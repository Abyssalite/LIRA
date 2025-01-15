import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";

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
        if (typeof project !== "string" || (!session && !Array.isArray(sessions))) {
            return json({ error: "Invalid request format" }, { status: 400 });
        }

        // Determine if processing a single session or multiple sessions
        const sessionList = session ? [session] : sessions;

        // Initialize variables to aggregate error counts and total recording length
        let totalErrorCount = 0;
        let totalRecordingLength = 0;

        // Collect errors for debugging purposes
        const errors = [];

        // Iterate over each provided session
        for (const sessionName of sessionList) {
            const filePath = path.join("uploads", project, sessionName, "comparator.json");

            try {
                // Check if the file exists
                await fs.access(filePath);

                // Read and parse the JSON file content
                const fileContent = await fs.readFile(filePath, "utf8");
                const data = JSON.parse(fileContent);

                // Validate that the data is in the expected format
                if (
                    !Array.isArray(data) ||
                    data.some(
                        (item) => typeof item.end !== "number" || typeof item.status !== "string"
                    )
                ) {
                    throw new Error("Invalid data format");
                }

                // Calculate error count and recording length for the current session
                let sessionErrorCount = 0;
                let sessionRecordingLength = 0;

                data.forEach((item) => {
                    if (item.status !== "ok") {
                        sessionErrorCount++;
                    }
                    if (item.end > sessionRecordingLength) {
                        sessionRecordingLength = item.end;
                    }
                });

                // Add session results to the total
                totalErrorCount += sessionErrorCount;
                totalRecordingLength += sessionRecordingLength;
            } catch (error) {
                // Collect session-specific error
                errors.push({ session: sessionName, error: error.message });
            }
        }

        // Convert total recording length from seconds to minutes
        totalRecordingLength = Math.round(totalRecordingLength / 60);

        // Return the aggregated results
        return json({
            totalErrorCount,
            totalRecordingLength,
            errors,
            type: session ? "single-session" : "multi-session",
        });
    } catch (error) {
        // Log and return a general error
        console.error("Failed to process project data:", error);
        return json({ error: "Failed to process project data" }, { status: 500 });
    }
};
