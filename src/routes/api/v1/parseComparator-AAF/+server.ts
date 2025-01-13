import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";
import { spawn } from "child_process";
import { SVELTE_URL } from "$lib/environment";

interface MarkerData {
    start?: number;
    end?: number;
    word?: string;
    status: string;
}

let listOfMarker: { Position: { value: number | undefined }; Comment: { value: string } }[] = [];

console.log("AAF Parse Started");


export const POST: RequestHandler = async ({ request }) => {
    try {
        const { projectName, sessionName, exportType } = await request.json();

        // Debugging: Überprüfe die Eingabedaten
        console.log("Request payload:", { projectName, sessionName, exportType });

        if (!projectName || !sessionName || !exportType) {
            return json({ error: "Invalid input" }, { status: 400 });
        }

        const filePath = path.join("uploads", projectName, sessionName, "comparator.json");

        try {
            // Check if the JSON file exists
            await fs.access(filePath);

            // Read and parse the JSON file content
            const fileContent = await fs.readFile(filePath, "utf8");
            const data = JSON.parse(fileContent);

            // Validate data format
            if (
                !Array.isArray(data) ||
                data.some((item) => typeof item.end !== "number" || typeof item.status !== "string")
            ) {
                console.warn(`Invalid data format in session ${sessionName}`);
                return json({ error: "Invalid data format" }, { status: 400 });
            }

            generateMarker(data);

            console.log({SVELTE_URL});

            if (exportType === "AAF") {
                const outputAAFPath = path.join("uploads", `${projectName}_${sessionName}.AAF`);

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
    listOfMarker = data.map((item) => ({
        Position: { value: item.start },
        Comment: { value: `${item.status} (${item.word})` }
    }));
}

async function runPythonScript(markers: any[], outputPath: string): Promise<{ error?: string }> {
    return new Promise((resolve) => {
        const pythonProcess = spawn("python3", [`./test.py`], {
            env: { ...process.env }
        });

        // Daten an das Python-Skript senden
        pythonProcess.stdin.write(JSON.stringify({ markers, outputPath }));
        pythonProcess.stdin.end();

        let errorOutput = "";
        pythonProcess.stderr.on("data", (data) => {
            errorOutput += data.toString();
        });

        pythonProcess.on("close", (code) => {
            if (code === 0) {
                resolve({});
            } else {
                resolve({ error: `Python script failed with code ${code}: ${errorOutput}` });
            }
        });
    });
}

function generateTextContent(markers: any[]): string {
    return markers
        .map((marker, index) => `${index + 1}. Position: ${marker.Position.value}, Comment: ${marker.Comment.value}`)
        .join("\n");
}
