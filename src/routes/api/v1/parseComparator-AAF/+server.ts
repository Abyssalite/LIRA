import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";
import { execFile } from "child_process";

interface MarkerData {
    ID: string;
    word: string;
    status: string;
    start?: number;
    end?: number;
}

let listOfMarker: { Position: { value: number | undefined }; Comment: { value: string } }[] = [];

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { projectName, sessionName, exportType } = await request.json();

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

            // Validierung der Daten
            if (
                !Array.isArray(data) ||
                data.some((item) => !item.ID || !item.status || typeof item.word !== "string")
            ) {
                console.warn(`Invalid data format in session ${sessionName}`);
                return json({ error: "Invalid data format" }, { status: 400 });
            }

            generateMarker(data);

            if (exportType === "AAF") {
                const outputAAFPath = path.join(
                    "uploads",
                    projectName,
                    sessionName,
                    `${projectName}_${sessionName}.AAF`
                );

                const pythonResult = await runPythonScript(listOfMarker, outputAAFPath);
                if (pythonResult.error) {
                    return json({ error: pythonResult.error }, { status: 501 });
                }

                return json({ success: true, outputPath: outputAAFPath });
            } else if (exportType === "Text") {
                // Textdatei generieren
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
 * Generates markers from the given data
 *          marker['DescribedSlots'].value = described_slots
            marker['Position'].value = 100
            marker['Comment'].value = "This is a comment"
            marker['CommentMarkerUser'].value = "username"
 * @param data The data to generate markers with positon and comment
 */
function generateMarker(data: MarkerData[]) {
    console.log("Input data for generateMarker:", data);

    let lastValidStart: number = 0; // Initialisiere mit 0, falls kein `start`-Wert existiert

    // Filtere die Daten, um nur die relevanten Statuswerte zu behalten
    const relevantData = data.filter((item) =>
        ["missing in audio", "extra in audio", "wrong in audio"].includes(item.status)
    );

    listOfMarker = relevantData.map((item) => {
        // Aktualisiere `lastValidStart`, wenn ein gültiger `start`-Wert vorhanden ist
        if (item.start !== undefined) {
            lastValidStart = item.start;
        }

        // Verwende den letzten verfügbaren `start`-Wert (oder 0, falls keiner existiert)
        return {
            Position: { value: Math.floor(lastValidStart) },
            Comment: {
                value: `${item.status} (${item.word})`
            }
        };
    });
}

async function runPythonScript(markers: any[], outputPath: string): Promise<{ error?: string }> {
    const scriptPath = path.resolve(
        "/home/joris/Dokumente/Sofware/VisualStudio/Buchfunk/buchfunk/src/routes/api/v1/generateAAF-Python/generateAAF.py"
    );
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

function generateTextContent(markers: any[]): string {
    return markers
        .map(
            (marker, index) =>
                `${index + 1}. Position: ${marker.Position.value ?? "unknown"}, Comment: ${marker.Comment.value}`
        )
        .join("\n");
}