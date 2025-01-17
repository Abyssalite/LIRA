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
    // Filtere nur relevante Statuswerte
    const relevantData = data.filter((item) =>
        ["missing in audio", "extra in audio", "wrong in audio"].includes(item.status)
    );

    let lastValidStart = 0; // Speichert den letzten gültigen Startwert
    let lastComputedStart: number | null = null; // Speichert den zuletzt berechneten Mittelwert

    // Finde den nächsten gültigen `start`-Wert für jeden Eintrag
    const filledData = relevantData.map((item, index) => {
        if (item.start !== undefined) {
            lastValidStart = item.start; // Aktualisiere den letzten gültigen Startwert
            lastComputedStart = null; // Zurücksetzen, da wir jetzt einen echten Startwert haben
            return item; // Wenn der `start`-Wert existiert, behalte ihn
        }

        // Suche den nächsten gültigen `start`-Wert
        let nextValidStart: number | null = null;
        for (let i = index + 1; i < relevantData.length; i++) {
            if (relevantData[i].start !== undefined) {
                nextValidStart = relevantData[i].start ?? null;
                break;
            }
        }

        // Berechne den Mittelwert oder verwende den letzten gültigen Wert
        const computedStart =
            lastValidStart !== null && nextValidStart !== null
                ? (lastValidStart + nextValidStart) / 2 // Mittelwert
                : lastValidStart !== null
                    ? lastValidStart // Nur der letzte gültige Wert vorhanden
                    : nextValidStart; // Nur der nächste gültige Wert vorhanden

        // Falls aufeinanderfolgende Einträge ohne `start`-Wert, nutze den zuletzt berechneten Startwert
        if (computedStart === undefined && lastComputedStart !== null) {
            item.start = lastComputedStart;
        } else {
            item.start = (computedStart ?? 0); // Fallback zu 0, falls keine Werte gefunden
        }

        // Speichere den berechneten Startwert für den nächsten Eintrag
        lastComputedStart = item.start;

        return item;
    });

    // item.start in 25 Frames pro Sekunde umrechnen (*25)
    filledData.forEach((item) => {
        item.start = item.start * 25;
    });

    // Sicherstellen, dass Positionen einzigartig sind
    for (let i = 1; i < filledData.length; i++) {
        if (filledData[i].start <= filledData[i - 1].start) {
            // Verschiebe den aktuellen Marker um 1 Frame nach hinten
            filledData[i].start = filledData[i - 1].start + 1; // 1 Frame = 0.04 Sekunden bei 25 fps
        }
    }

    // Generiere die Marker-Liste
    listOfMarker = filledData.map((item) => ({
        Position: { value: Math.floor((item.start ?? 0)) },
        Comment: {
            value: `${item.status} (${item.word})`
        }
    }));

}



async function runPythonScript(markers: any[], outputPath: string): Promise<{ error?: string }> {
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

function generateTextContent(markers: any[]): string {
    return markers
        .map(
            (marker, index) =>
                `${index + 1}. Position: ${marker.Position.value ?? "unknown"}, Comment: ${marker.Comment.value}`
        )
        .join("\n");
}
