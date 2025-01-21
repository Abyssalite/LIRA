/**
 * @file MarkerDataHandler.ts
 * This file contains a server-side endpoint for handling requests to process marker data.
 * It validates the input data, generates markers, and provides export options in either AAF or text format.
 */

import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";
import { execFile } from "child_process";

/**
 * Interface representing the structure of marker data.
 */
interface MarkerData {
    ID: string; // Unique identifier for the marker
    word: string; // Associated word for the marker
    status: string; // Status of the marker (e.g., "missing in audio", "extra in audio")
    start?: number; // Optional start position in seconds
    end?: number; // Optional end position in seconds
}

/**
 * Global variable to store the generated marker list.
 */
let listOfMarker: {
    Length: { value: number | undefined };
    Position: { value: number | undefined };
    Comment: { value: string };
}[] = [];

/**
 * POST endpoint to handle requests for processing marker data.
 * Validates input, processes data, and exports it in the requested format.
 *
 * @param request - Incoming HTTP request
 * @returns HTTP response with success or error details
 */
export const POST: RequestHandler = async ({ request }) => {
    try {
        // Parse request body
        const { projectName, sessionName, exportType } = await request.json();

        // Validate input parameters
        if (!projectName || !sessionName || !exportType) {
            return json({ error: "Invalid input" }, { status: 400 });
        }

        const filePath = path.join("uploads", projectName, sessionName, "comparator.json");

        try {
            // Check if the JSON file exists
            await fs.access(filePath);

            // Read and parse the JSON file content
            const fileContent = await fs.readFile(filePath, "utf8");
            const data: MarkerData[] = JSON.parse(fileContent);

            // Validate the data format
            if (
                !Array.isArray(data) ||
                data.some((item) => !item.ID || !item.status || typeof item.word !== "string")
            ) {
                console.warn(`Invalid data format in session ${sessionName}`);
                return json({ error: "Invalid data format" }, { status: 400 });
            }

            // Generate markers from the data
            generateMarker(data);

            // Handle export types
            if (exportType === "AAF") {
                const outputAAFPath = path.join(
                    "uploads",
                    projectName,
                    sessionName,
                    `${projectName}_${sessionName}.AAF`
                );

                // Run Python script to generate AAF file
                const pythonResult = await runPythonScript(listOfMarker, outputAAFPath);
                if (pythonResult.error) {
                    return json({ error: pythonResult.error }, { status: 501 });
                }

                return json({ success: true, outputPath: outputAAFPath });
            } else if (exportType === "Text") {
                // Generate text file content
                const textContent = generateTextContent(listOfMarker);
                return new Response(textContent, {
                    headers: { "Content-Type": "text/plain" }
                });
            } else {
                return json({ error: "Unsupported export type" }, { status: 400 });
            }
        } catch (error) {
            console.error("Failed to process project data:", error);
            return json({ error: "Failed to process project data" }, { status: 502 });
        }
    } catch (error) {
        console.error("Failed to parse request:", error);
        return json({ error: "Failed to parse request" }, { status: 400 });
    }
};

/**
 * Generates markers from the provided data and calculates positions and lengths.
 *
 * @param data - Array of MarkerData to process
 */
function generateMarker(data: MarkerData[]) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let lastValidEnd = 0; // Stores the last valid `end` value

    /* Für Mittelwertberechnung, welche eventuell obsolet geworden ist. Kann benutzt werden für zukünmftige Anpassungen
        let lastComputedStart: number | null = null; // Speichert den zuletzt berechneten Mittelwert
    
        // Finde den nächsten gültigen `start`-Wert für jeden Eintrag
        const filledData = data.map((item, index) => {
            if (item.start !== undefined) {
                lastValidEnd = item.end ?? item.start; // Aktualisiere den letzten gültigen Endwert (oder Startwert, wenn Endwert fehlt)
                lastComputedStart = null; // Zurücksetzen, da wir jetzt einen echten Startwert haben
                return item; // Wenn der `start`-Wert existiert, behalte ihn
            }
    
            // Suche den nächsten gültigen `start`-Wert
            let nextValidStart: number | null = null;
            for (let i = index + 1; i < data.length; i++) {
                if (data[i].start !== undefined) {
                    nextValidStart = data[i].start ?? null;
                    break;
                }
            }
    
            // Berechne den Mittelwert basierend auf `lastValidEnd` und `nextValidStart`
            const computedStart =
                lastValidEnd !== null && nextValidStart !== null
                    ? (lastValidEnd + nextValidStart) / 2 // Mittelwert berechnen
                    : lastValidEnd !== null
                      ? lastValidEnd // Nur der letzte gültige Endwert vorhanden
                      : nextValidStart; // Nur der nächste gültige Startwert vorhanden
    
            // Falls aufeinanderfolgende Einträge ohne `start`-Wert, nutze den zuletzt berechneten Startwert
            if (computedStart === undefined && lastComputedStart !== null) {
                item.start = lastComputedStart;
            } else {
                item.start = computedStart ?? 0; // Fallback zu 0, falls keine Werte gefunden
            }
    
            // Speichere den berechneten Startwert für den nächsten Eintrag
            lastComputedStart = item.start;
    
            return item;
        });
    */

    // Fill missing start/end values and calculate positions
    const filledData = data.map((item, index) => {
        if (item.start !== undefined) {
            lastValidEnd = item.end ?? item.start;
            return item;
        }

        if (item.status === "missing in audio") {
            let lastEnd = 0;
            for (let i = index - 1; i >= 0; i--) {
                if (data[i].end !== undefined) {
                    lastEnd = data[i].end ?? lastEnd;
                    break;
                }
            }

            let nextStart = 0;
            for (let i = index + 1; i < data.length; i++) {
                if (data[i].start !== undefined) {
                    nextStart = data[i].start ?? 0;
                    break;
                }
            }

            item.start = lastEnd;
            item.end = nextStart;
        } else {
            item.start = item.start ?? 0;
            item.end = item.end ?? item.start;
        }

        return item;
    });

    // Convert start times to frames (25 FPS)
    filledData.forEach((item) => {
        item.start = (item.start ?? 0) * 25;
        if (item.end !== undefined) {
            item.end = item.end * 25;
        }
    });

    // Ensure unique positions and filter by relevant statuses
    const relevantData = filledData.filter((item) =>
        ["missing in audio", "extra in audio", "wrong in audio"].includes(item.status)
    );
    if (relevantData.length === 0) {
        console.warn("No relevant data found for markers.");
        return;
    } else {
        for (let i = 1; i < relevantData.length; i++) {
            if ((relevantData[i].start ?? 0) <= (relevantData[i - 1].start ?? 0)) {
                relevantData[i].start = (relevantData[i - 1].start ?? 0) + 1;
            }
        }
    }

    // Generate the marker list
    listOfMarker = relevantData.map((item) => ({
        Length: {
            value:
                item.status === "missing in audio"
                    ? 0
                    : item.end && item.start
                      ? Math.floor((item.end ?? 0) - (item.start ?? 0))
                      : 0
        },
        Position: { value: Math.floor(item.start ?? 0) },
        Comment: {
            value: `${item.status} (${item.word})`
        }
    }));
}

/**
 * Executes a Python script to generate an AAF file.
 *
 * @param markers - Array of markers to process
 * @param outputPath - Path to save the generated AAF file
 * @returns Result of the Python script execution
 */
async function runPythonScript(
    markers: typeof listOfMarker,
    outputPath: string
): Promise<{ error?: string }> {
    const scriptPath = path.resolve("./src/routes/api/v1/generateAAF-Python/generateAAF.py");

    const inputData = JSON.stringify({ markers, outputPath });

    return new Promise((resolve) => {
        const pythonProcess = execFile(
            "python3",
            [scriptPath],
            { maxBuffer: 1024 * 1024 * 10 },
            (error, stdout, stderr) => {
                if (error) {
                    resolve({ error: `Execution failed: ${stderr || error.message}` });
                } else {
                    console.log("Python output:", stdout);
                    resolve({});
                }
            }
        );

        if (pythonProcess.stdin) {
            pythonProcess.stdin.write(inputData);
            pythonProcess.stdin.end();
        } else {
            resolve({ error: "Failed to write data to Python script." });
        }
    });
}

/**
 * Generates text content from the list of markers.
 *
 * @param markers - Array of markers to convert into text format
 * @returns Generated text content
 */
function generateTextContent(markers: typeof listOfMarker): string {
    const frameRate = 25; // Frames per second

    return markers
        .map((marker, index) => {
            return (
                `${index + 1}. Start: ${((marker.Position.value ?? 0) / frameRate).toFixed(2)}s, End: ${(((marker.Position.value ?? 0) + (marker.Length.value ?? 0)) / frameRate).toFixed(2)}s, ` +
                `Comment: ${marker.Comment.value}`
            );
        })
        .join("\n");
}
