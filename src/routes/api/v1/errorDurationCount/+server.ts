import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";
import type { CompareResult } from "../comparator/helpers";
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
        //console.log("Ich bin in der errorDurationCount API");
        const { project, session, sessions } = await request.json();
        //console.log("Received POST data:", { project, session, sessions });

        // Validate input
        if (!project || (!session && !Array.isArray(sessions))) {
            console.error("Invalid request format:", { project, session, sessions });
            return json({ error: "Invalid project or session data" }, { status: 400 });
        }

        if (!project || (!session && !sessions)) {
            console.error("Invalid input. Missing project or session/sessions.");
            return json({ error: "Invalid input" }, { status: 400 });
        }

        // Determine if processing a single session or multiple sessions
        const sessionList = session ? [session] : sessions;
        if (!sessionList || sessionList.length === 0) {
            return json({ error: "No sessions provided" }, { status: 400 });
        }

        //console.log("Received Project:", project);
        //console.log("Received Session List:", sessionList);

        // Initialize variables to aggregate error counts and total recording length
        let totalErrorCount = 0;
        let totalRecordingLength = 0;

        // Iterate over each provided session
        for (const sessionName of sessionList) {
            if (!sessionName) {
                //console.warn(`Skipping invalid session name: ${sessionName}`);
                continue;
            }

            const filePath = path.join("uploads", project, sessionName, "comparator.json");
            //console.log("Processing session:", sessionName, "File Path:", filePath);

            try {
                // Check if the file exists
                await fs.access(filePath);
                //console.log("File exists:", filePath);

                // Read and parse the JSON file content
                const fileContent = await fs.readFile(filePath, "utf8");
                const data = JSON.parse(fileContent);

                // Validate that the data is in the expected format
                /*if (
                    !Array.isArray(data) ||
                    data.some(
                        (item) => typeof item.end !== "number" || typeof item.status !== "string"
                    )
                ) {
                    console.warn(`Invalid data format in session ${session}`);
                    continue; // Skip if the data format is invalid
                }*/

                // Calculate error count and recording length for the current session
                let sessionErrorCount = 0;
                let sessionRecordingLength = 0;

                data.forEach((item: CompareResult) => {
                    if (item.status !== "ok") {
                        sessionErrorCount++;
                        //console.log("SessionErrorCount: " + sessionErrorCount);
                    }
                    sessionRecordingLength = Math.max(sessionRecordingLength, item.end ?? 0);
                });

                // Add session results to the total
                totalErrorCount += sessionErrorCount;
                totalRecordingLength += sessionRecordingLength;

                /*console.log(
                    `Session: ${sessionName}, Errors: ${sessionErrorCount}, 
                    Length: ${sessionRecordingLength}`
                );*/
            } catch {
                //console.warn(`Could not read or process file for session ${session}:`);
                continue; // Skip if the file can't be read or processed
            }
        }

        /*console.log(`Total Error Count: ${totalErrorCount}`);
        console.log(`Total Recording Length (seconds): ${totalRecordingLength}`);
        console.log("Input data:", { project, session, sessions });
        console.log("Session list:", sessionList);
        console.log("---------------------------------------------");*/

        // Convert total recording length from seconds to minutes
        totalRecordingLength = Math.round(totalRecordingLength / 60);

        // Return the aggregated results
        return json({
            totalErrorCount,
            totalRecordingLength,
            type: session ? "single-session" : "multi-session"
        });
    } catch (error) {
        console.error("Failed to process project data:", error);
        return json({ error: "Failed to process project data" }, { status: 500 });
    }
};
