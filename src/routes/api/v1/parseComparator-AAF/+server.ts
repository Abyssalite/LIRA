/**
 * @description This file contains a server-side endpoint for processing marker data.
 * It validates input data, generates markers based on missing or incorrect audio sections,
 * and provides export options in either AAF or plain text format.
 */

import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";
import { execFile } from "child_process";
import { SVELTE_URL } from "$lib/environment";

/**
 * Interface representing the structure of marker data.
 */
interface MarkerData {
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
            const { validData, errors } = validateMarkerData(data);

            if (errors.length > 0) {
                console.warn(`Validation errors in session ${sessionName}:`, errors);
                return json({ error: "Invalid data format", details: errors }, { status: 400 });
            }

            if (validData.length === 0) {
                return json({ error: "No valid data found." }, { status: 400 });
            }

            // generate data with valid data
            generateMarker(validData);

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
                return json({ error: "Unsupported export type" }, { status: 402 });
            }
        } catch (error) {
            console.error("Failed to process project data:", error);
            return json({ error: "Failed to process project data" }, { status: 502 });
        }
    } catch (error) {
        console.error("Failed to parse request:", error);
        return json({ error: "Failed to parse request" }, { status: 403 });
    }
};

/**
 * Validates marker data structure.
 * Ensures that each marker has a valid status and word if required.
 *
 * @param data - Array of marker data to validate
 * @returns An object containing valid data and a list of errors (if any)
 */
function validateMarkerData(data: MarkerData[]): { validData: MarkerData[]; errors: string[] } {
    const validData: MarkerData[] = [];
    const errors: string[] = [];

    if (!Array.isArray(data)) {
        errors.push("Data is not an array.");
        return { validData, errors };
    }

    data.forEach((item, index) => {
        if (!item.status || typeof item.status !== "string") {
            errors.push(`Item ${index} has an invalid or missing status.`);
        }
        if (item.status !== "silence" && (!item.word || typeof item.word !== "string")) {
            errors.push(`Item ${index} has an invalid or missing word.`);
        }

        if (
            typeof item.status === "string" &&
            (item.status === "silence" || typeof item.word === "string")
        ) {
            validData.push({
                word: typeof item.word === "string" ? item.word : "",
                status: item.status,
                start: typeof item.start === "number" ? item.start : undefined,
                end: typeof item.end === "number" ? item.end : undefined
            });
        }
    });
    return { validData, errors };
}

/**
 * Generates markers from the provided data and calculates positions and lengths.
 *
 * Ausführliche Erklärung:
 * Hier werden hauptsächlich für "missing in audio" Fehler ohne Zeitstempel neue Start und Endzeiten berechnet.
 * Die neuen Zeiten werden so berechnet, dass sie in der Mitte zwischen den letzten verfügbaren Endwert und dem nächsten verfügbaren Startwert liegen,
 * da Samplitude keine Bereichsmarker akzeptiert und eine Mittelwertberechnung am sinvollsten für eine übersichtliche Darstellung erscheint.
 * Die Fehler werden um jeweils 1/25 Sekunden (1 Frame) versetzt, um eine Überlappung zu vermeiden, da Samplitude Marker mit dem gleichen Startwert ignoriert.
 * Dabei werden aufeinanderfolgende Fehler ohne Zeitstempel als ein Block angesehen, wobei der Fehler in der Mitte den Mittelwert zugeteilt bekommt.
 * Falls aufgrund der Verschiebung um 1 Fame nach vorne oder hinten valide vorherige Marker oder spätere Marker überschritten werden sollten,
 * werden die Wörter der überschreitenden Marker an den ersten oder letzten im Bereich befindlichen Marker angehängt.
 * Das kann dazu führen, dass ein Marker mehrere Wörter enthält, die durch Leerzeichen getrennt sind und die Fehleranzahl geringer ist.
 * @param data - Array of MarkerData to process
 */
function generateMarker(data: MarkerData[]) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let lastValidEnd = 0;
    let missingInAudioBlock: MarkerData[] = [];
    const filledData: MarkerData[] = [];

    for (let i = 0; i < data.length; i++) {
        const item = data[i];

        if (item.status === "missing in audio") {
            missingInAudioBlock.push({ ...item });
            continue;
        }

        if (missingInAudioBlock.length > 0) {
            const nextValidStart = item.start ?? null;
            if (lastValidEnd !== null && nextValidStart !== null) {
                const blockCenter = (lastValidEnd + nextValidStart) / 2;
                const numErrors = missingInAudioBlock.length;
                const halfCount = Math.floor(numErrors / 2);

                let collectedWordsBefore = "";
                let collectedWordsAfter = "";
                let firstValidMarkerIndex = -1;
                let lastValidMarkerIndex = -1;

                for (let j = 0; j < numErrors; j++) {
                    const offset = (j - halfCount) * (1 / 25);
                    const newStart = blockCenter + offset;

                    if (newStart < lastValidEnd) {
                        collectedWordsBefore += " " + missingInAudioBlock[j].word;
                        continue;
                    }
                    if (newStart > nextValidStart) {
                        collectedWordsAfter += " " + missingInAudioBlock[j].word;
                        continue;
                    }

                    missingInAudioBlock[j].start = Math.round(newStart * 25);
                    missingInAudioBlock[j].end = (missingInAudioBlock[j].start ?? 0) + 1;

                    if (firstValidMarkerIndex === -1) {
                        firstValidMarkerIndex = filledData.length;
                    }
                    lastValidMarkerIndex = filledData.length;

                    filledData.push(missingInAudioBlock[j]);
                }

                // Füge die gesammelten Wörter an die richtigen Marker an
                if (firstValidMarkerIndex !== -1 && collectedWordsBefore) {
                    filledData[firstValidMarkerIndex].word =
                        collectedWordsBefore.trim() + " " + filledData[firstValidMarkerIndex].word;
                }
                if (lastValidMarkerIndex !== -1 && collectedWordsAfter) {
                    filledData[lastValidMarkerIndex].word += " " + collectedWordsAfter.trim();
                }
            }
            missingInAudioBlock = [];
        }

        if (item.start !== undefined) {
            lastValidEnd = item.end ?? item.start;
        }

        /* 
        Convert start times and end times to frames (25 FPS)
        Example: 2,19 seconds * 25 = Math.round(54,75 frames) -> 55 frames

        Ausführliche Erklärung:
        Die Konvertierung in Frames ist leider zwingend notwendig, 
        da das pyaaf2 Tool aus dem Python Script keine Sekundenwerte akzeptiert.
        Es entsteht eine maximale Abweichung von 20ms pro Start ODER End Wert.
        Dies hat zur Folge, dass die daraus resultierende Duration/Length des Markers
        um maximal 40ms (1 Frame) abweichen kann. 
        */
        if (item.status !== "missing in audio") {
            item.start = Math.round((item.start ?? 0) * 25);
            if (item.end !== undefined) {
                item.end = Math.round(item.end * 25);
            }
            filledData.push(item);
        }
    }

    // Falls am Ende noch ein Block mit "missing in audio" übrig bleibt
    if (missingInAudioBlock.length > 0) {
        let blockStart = lastValidEnd ?? 0;
        let collectedWordsBefore = "";
        let firstValidMarkerIndex = -1;

        for (let j = 0; j < missingInAudioBlock.length; j++) {
            if (blockStart > (data[data.length - 1]?.start ?? Number.MAX_SAFE_INTEGER)) {
                collectedWordsBefore += " " + missingInAudioBlock[j].word;
                continue;
            }

            missingInAudioBlock[j].start = Math.round(blockStart * 25);
            missingInAudioBlock[j].end = (missingInAudioBlock[j].start ?? 0) + 1;

            if (firstValidMarkerIndex === -1) {
                firstValidMarkerIndex = filledData.length;
            }

            blockStart += 1 / 25;
            filledData.push(missingInAudioBlock[j]);
        }

        if (firstValidMarkerIndex !== -1 && collectedWordsBefore) {
            filledData[firstValidMarkerIndex].word =
                collectedWordsBefore.trim() + " " + filledData[firstValidMarkerIndex].word;
        }
    }

    /**
     * Ensure unique positions and filter by relevant statuses
     * because Samplitude will ignore marker entries with the same position
     * mostly important for "missing in audio" and "silence" with no timestamps
     */
    const relevantData = filledData.filter((item) =>
        ["missing in audio", "extra in audio", "wrong in audio", "silence"].includes(item.status)
    );

    if (relevantData.length === 0) {
        console.warn("No relevant data found for markers.");
        return;
    }

    for (let i = 1; i < relevantData.length; i++) {
        if ((relevantData[i].start ?? 0) <= (relevantData[i - 1].start ?? 0)) {
            relevantData[i].start = (relevantData[i - 1].start ?? 0) + 1;
        }
        if ((relevantData[i].end ?? 0) <= (relevantData[i - 1].end ?? 0)) {
            relevantData[i].end = (relevantData[i - 1].end ?? 0) + 1;
        }
    }

    // Generate the marker list
    listOfMarker = relevantData.map((item) => ({
        Length: {
            value: item.end && item.start ? (item.end ?? 0) - (item.start ?? 0) : 0
        },
        Position: { value: item.start ?? 0 },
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
    const scriptPath = import.meta.env.MODE === "development" || import.meta.env.MODE === "test" ?
        path.resolve("./src/routes/api/v1/generateAAF-Python/generateAAF.py") :
        path.resolve("/app/src/routes/api/v1/generateAAF-Python/generateAAF.py");

    // Verwende den Python-Pfad aus dem Virtual Environment
    // const pythonPath = "/app/python_env/bin/python";

    const inputData = JSON.stringify({ markers, outputPath });

    return new Promise((resolve) => {
        const pythonProcess = execFile(
            "python3",
            // pythonPath, // Python aus dem Virtual Environment, bei Problemen kann das mit "python3" ersetzt werden
            [scriptPath], // Pfad zum Python-Script
            { maxBuffer: 1024 * 1024 * 10 },
            (error, _, stderr) => {
                if (error) {
                    console.error("Python script execution failed!");
                    console.error("Error:", error.message);
                    resolve({ error: `Execution failed: ${stderr || error.message}` });
                } else {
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
            const startInSeconds = (marker.Position.value ?? 0) / frameRate;
            const endInSeconds =
                ((marker.Position.value ?? 0) + (marker.Length.value ?? 0)) / frameRate;

            return (
                `${index + 1}. Start: ${startInSeconds.toFixed(2)}s, End: ${endInSeconds.toFixed(2)}s, ` +
                `Comment: ${marker.Comment.value}`
            );
        })
        .join("\n");
}
