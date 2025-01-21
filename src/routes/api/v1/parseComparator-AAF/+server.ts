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

let listOfMarker: {
    Length: { value: number | undefined };
    Position: { value: number | undefined };
    Comment: { value: string };
}[] = [];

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
    let lastValidEnd = 0; // Speichert den letzten gültigen `end`-Wert

    /* Für Mittelwertberechnung, welche eventuell obsolet geworden ist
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
    const filledData = data.map((item, index) => {
        if (item.start !== undefined) {
            lastValidEnd = item.end ?? item.start; // Aktualisiere den letzten gültigen Endwert (oder Startwert, wenn Endwert fehlt)
            return item; // Wenn der `start`-Wert existiert, behalte ihn
        }

        if (item.status === "missing in audio") {
            // Finde den letzten gültigen Endwert
            let lastEnd = 0;
            for (let i = index - 1; i >= 0; i--) {
                if (data[i].end !== undefined) {
                    lastEnd = data[i].end;
                    break;
                }
            }

            // Finde den nächsten gültigen Startwert
            let nextStart = 0;
            for (let i = index + 1; i < data.length; i++) {
                if (data[i].start !== undefined) {
                    nextStart = data[i].start;
                    break;
                }
            }

            // Setze Start- und Endzeit für "missing in audio"
            item.start = lastEnd;
            item.end = nextStart;
        } else {
            // Standardmäßig keine Änderung, falls `start` fehlt und kein "missing in audio"
            item.start = item.start ?? 0;
            item.end = item.end ?? item.start;
        }

        return item;
    });

    // item.start in 25 Frames pro Sekunde umrechnen (*25)
    filledData.forEach((item) => {
        item.start = (item.start ?? 0) * 25;
        if (item.end !== undefined) {
            item.end = item.end * 25;
        }
    });

    // Sicherstellen, dass Positionen einzigartig sind und nur Fehler mit "missing in audio", "extra in audio" oder "wrong in audio" berücksichtigt werden
    const relevantData = filledData.filter((item) =>
        ["missing in audio", "extra in audio", "wrong in audio"].includes(item.status)
    );
    for (let i = 1; i < relevantData.length; i++) {
        if (relevantData[i].start <= relevantData[i - 1].start) {
            // Verschiebe den aktuellen Marker um 1 Frame nach hinten
            relevantData[i].start = relevantData[i - 1].start + 1; // 1 Frame = 0.04 Sekunden bei 25 fps
        }
    }

    // Generiere die Marker-Liste
    listOfMarker = relevantData.map((item) => ({
        Length: {
            value:
                item.status === "missing in audio"
                    ? 0 // Keine Länge für "missing in audio"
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
    const frameRate = 25;

    return markers
        .map((marker, index) => {
            return (
                `${index + 1}. Start: ${(marker.Position.value / frameRate).toFixed(2)}s, End: ${((marker.Position.value + marker.Length.value) / frameRate).toFixed(2)}s, ` +
                `Comment: ${marker.Comment.value}`
            );
        })
        .join("\n");
}
