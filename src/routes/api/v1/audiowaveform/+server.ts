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
    } catch (error) {
        throw new Error("Fehler bei der Audioverarbeitung: " + (error as string));
    }

    return new Response("ok");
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
    const command = `audiowaveform -i "${inputFile}" -o "${outputFile}" --bits 8`;
    console.log(`Führe aus: ${command}`);
    await runCommand(command);
    console.log(`JSON wurde erzeugt: ${outputFile}`);
}
