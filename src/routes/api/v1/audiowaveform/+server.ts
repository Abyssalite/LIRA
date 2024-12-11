import type { RequestHandler } from "@sveltejs/kit";
import { exec } from "child_process";
import fs from "fs";

export const POST: RequestHandler = async ({ request }) => {
    const body: { inputFile?: string; outputFile?: string } = await request.json();

    if (!body.inputFile || !body.outputFile) {
        throw new Error("Eingabe- und Ausgabedatei müssen angegeben werden.");
    }

    try {
        await processAudio(body.inputFile, body.outputFile);
        scaleJSON(body.outputFile);
    } catch (error) {
        throw new Error("Fehler bei der Audioverarbeitung: " + (error as string));
    }

    return new Response("ok");
};

export const GET: RequestHandler = ({ url }) => {
    const file = url.searchParams.get("file");

    if (!file) {
        return new Response("No file given", {
            status: 400
        });
    }

    if (!file.endsWith(".mp3")) {
        return new Response("File must be an mp3", {
            status: 400
        });
    }

    if (!fs.existsSync("uploads/" + file)) {
        return new Response("File not found", {
            status: 400
        });
    }

    if (url.searchParams.has("audio")) {
        const fileBuffer = fs.readFileSync("uploads/" + file);

        return new Response(fileBuffer, {
            headers: {
                "Content-Type": "audio/mpeg",
                "Content-Disposition": `inline; filename="${file}"`
            }
        });
    }

    return new Response(fs.readFileSync("uploads/" + file.replace(".mp3", "_audiowaveform.json")));
};

// Funktion zum Ausführen eines Befehls
function runCommand(command: string): Promise<string> {
    return new Promise((resolve, reject) => {
        exec(command, (error, stdout, stderr) => {
            if (error) {
                console.error(`Fehler beim Ausführen des Befehls: ${error.message}`);
                return reject(error);
            }
            if (stderr) {
                console.warn(`Warnung: ${stderr}`);
            }
            resolve(stdout);
        });
    });
}

// Audioverarbeitung mit audiowaveform
async function processAudio(inputFile: string, outputFile: string) {
    const command = `audiowaveform -i "${inputFile}" -o "${outputFile}" 
    --pixels-per-second 20 --bits 8`;
    console.log(`Führe aus: ${command}`);
    await runCommand(command);
    console.log(`JSON wurde erzeugt: ${outputFile}`);
}

// JSON-Skalierung
function scaleJSON(fileName: string) {
    const fileContent = fs.readFileSync(fileName, "utf8");
    const jsonContent = JSON.parse(fileContent);
    const data = jsonContent.data;
    const channels = jsonContent.channels;

    const digits = 2;
    const maxVal = Math.max(...data);

    // Normalisierte Werte berechnen
    const newData = data.map((x: number) => parseFloat((x / maxVal).toFixed(digits)));

    // Daten für mehrere Kanäle de-interleaven (falls notwendig)
    if (channels > 1) {
        jsonContent.data = deinterleave(newData, channels);
    } else {
        jsonContent.data = newData;
    }

    fs.writeFileSync(fileName, JSON.stringify(jsonContent));
    console.log(`JSON erfolgreich skaliert: ${fileName}`);
}

function deinterleave(data: number[], channelCount: number): number[][] {
    const deinterleaved = Array.from({ length: channelCount * 2 }, (_, idx) =>
        data.filter((_, i) => i % (channelCount * 2) === idx)
    );

    return Array.from({ length: channelCount }, (_, ch) => {
        const idx1 = ch * 2;
        const idx2 = ch * 2 + 1;
        const chData: number[] = [];
        for (let i = 0; i < deinterleaved[idx1].length; i++) {
            chData.push(deinterleaved[idx1][i]);
            if (deinterleaved[idx2][i] !== undefined) {
                chData.push(deinterleaved[idx2][i]);
            }
        }
        return chData;
    });
}
