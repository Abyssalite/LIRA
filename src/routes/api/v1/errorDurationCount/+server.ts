import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";
import type { CompareResult } from "../comparator/helpers";

/**
 * Aggregates error counts and recording lengths for a specific project,
 * based on a single session or a list of sessions.
 * @param request - The incoming request containing the project name
 * and either a session name or list of session names
 * @returns JSON containing the total error count and the total recording length
 * for the specified sessions.
 */
export const POST: RequestHandler = async ({ request }) => {
    try {
        const { project, session, sessions } = await request.json();

        // Validate input
        if (!project || (!session && !Array.isArray(sessions))) {
            console.error("Invalid request format:", { project, session, sessions });
            return json({ error: "Invalid project or session data" }, { status: 400 });
        }

        // Determine if processing a single session or multiple sessions
        const sessionList = session
            ? [session]
            : sessions.filter((s: string) => s !== "manuscript");
        if (!sessionList || sessionList.length === 0) {
            return json({ error: "No sessions provided" }, { status: 400 });
        }

        // Initialize variables to aggregate error counts and total recording length
        let totalErrorCount = 0;
        let totalRecordingLength = 0;

        // Collect errors for debugging purposes
        const errors = [];

        // Process each session concurrently
        await Promise.all(
            sessionList.map(async (sessionName) => {
                const sessionDir = path.join("uploads", project, sessionName);
                const filePath = path.join(sessionDir, "comparator.json");

                const startTime = Date.now();

                try {
                    // Check if the file exists and read its content
                    const fileContent = await fs.readFile(filePath, "utf8");
                    const data = JSON.parse(fileContent);

                    // Validate that the data is in the expected format
                    if (
                        !Array.isArray(data) ||
                        data.some((item) => typeof item.status !== "string")
                    ) {
                        throw new Error("Invalid data format");
                    }

                    // Calculate error count and recording length for the current session
                    let sessionErrorCount = 0;
                    let sessionRecordingLength = 0;

                    data.forEach((item: CompareResult) => {
                        if (item.status !== "ok") {
                            sessionErrorCount++;
                        }
                        sessionRecordingLength = Math.max(sessionRecordingLength, item.end ?? 0);
                    });

                    // Add session results to the total
                    totalErrorCount += sessionErrorCount;
                    totalRecordingLength += sessionRecordingLength;

                    // Save session-specific results to files
                    await fs.writeFile(
                        path.join(sessionDir, `${sessionName}.error`),
                        sessionErrorCount.toString(),
                        "utf8"
                    );
                    await fs.writeFile(
                        path.join(sessionDir, `${sessionName}.reclength`),
                        sessionRecordingLength.toString(),
                        "utf8"
                    );
                } catch (error) {
                    // Collect session-specific error
                    errors.push({ session: sessionName, error: String(error) });
                } finally {
                    const endTime = Date.now();
                    console.log(
                        `Session ${sessionName} took ${endTime - startTime} ms to process.`
                    );
                }
            })
        );

        // Convert total recording length from seconds to minutes
        totalRecordingLength = Math.round(totalRecordingLength / 60);

        // Aggregate return value
        const returnData = {
            totalErrorCount,
            totalRecordingLength,
            errors,
            type: session ? "single-session" : "multi-session"
        };

        return json(returnData);
    } catch (error) {
        // Log and return a general error
        console.error("Failed to process project data:", error);
        return json({ error: "Failed to process project data" }, { status: 500 });
    }
};
