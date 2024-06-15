import type { RequestHandler } from "@sveltejs/kit";
import websocket from "ws";
import fs from "fs";
import Ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";

process.on("uncaughtException", (err) => {
    console.error("Unbehandelter Fehler:", err);
});

export const GET: RequestHandler = async ({ url }) => {
    const { searchParams } = new URL(url);
    const file = searchParams.get("file");

    if (!file) {
        return new Response("No file given", {
            status: 400
        });
    }

    const filePath = "static/" + file.replace(".wav", ".json");

    if (!fs.existsSync(filePath)) {
        return new Response("No results found", {
            status: 404
        });
    }

    const data = fs.readFileSync(filePath);
    const lastEntry = JSON.parse(data.toString()).pop();
    const lastResult = lastEntry.result.pop();

    const audioLength = 244.2;
    const percentage = Math.min((lastResult.end / audioLength) * 100, 100);

    return new Response(percentage.toFixed(0) + "%", {
        status: 200,
        headers: { "Content-Type": "application/json" }
    });
};

/**
 * This endpoint sends a .wav file to the Vosk server and returns the result
 *
 * @param {Request} request the request sent to the server
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request }) => {
    const body = await request.json();

    if (!body.file) {
        return new Response("No file given", {
            status: 400
        });
    }

    const filePath = "static/" + body.file;
    const compressedFilePath = filePath.replace(".wav", "_compressed_8000.wav");

    if (!fs.existsSync(compressedFilePath)) {
        await convertAudio(filePath, compressedFilePath);
    }

    const ws = new websocket("ws://188.40.118.243:2700"); //"ws://141.57.8.206:2700"
    ws.on("open", function open() {
        console.log("Reading file");
        const readStream = fs.createReadStream(compressedFilePath);
        readStream.on("data", function (chunk) {
            ws.send(chunk);
        });
        readStream.on("end", function () {
            ws.send(`{"eof" : 1}`);
            console.log("All data sent");
        });
    });

    // Ergebnisse zusammenfügen und in JSON Datei neben filePath speichern
    let result = "[";
    ws.on("message", function incoming(data: Buffer) {
        // Konvertiert den Buffer in einen lesbaren String
        const jsonString = data.toString("utf8");
        const jsonData = JSON.parse(jsonString);

        if (jsonData.partial) return;

        result += jsonString + ",";
        fs.writeFileSync(filePath.replace(".wav", ".json"), result.slice(0, -1) + "]");

        const lastResult = jsonData.result.pop();

        const audioLength = 244.2;
        const percentage = Math.min((lastResult.end / audioLength) * 100, 100);

        // Verarbeiten die empfangenen Daten
        console.log(jsonData.text);
        console.log("Fortschritt: " + percentage.toFixed(0) + "%");
    });

    ws.on("error", function error(err: Error) {
        console.error("Fehler", err.message);
    });

    ws.on("close", function close(code, reason) {
        // Close Codes Übersicht https://developer.mozilla.org/en-US/docs/Web/API/CloseEvent/code
        console.warn("Closed", code, reason.toString());
        fs.writeFileSync(filePath.replace(".wav", ".json"), result.slice(0, -1) + "]");
    });

    return new Response("ok", {
        status: 200,
        headers: { "Content-Type": "application/json" }
    });
};

/**
 *
 * Converts the input audio file to a new file with the specified frequency inside the inputpath.
 * @param inputpath - The path of the input audio file.
 * @param frequency - The desired frequency of the output audio file.
 * @remarks creates a converted .wav inside the input path named after the input file+ "compressed" + frequency.
 */
async function convertAudio(inputPath: string, outputPath: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const command = Ffmpeg(inputPath).setFfmpegPath(ffmpegPath.path);
        //outputPath is input with _compressed_frequeny.wav appende
        command.on("error", function (err: Error) {
            console.log("An error occurred: " + err.message);
            return reject("An error occurred: " + err.message);
        });
        command.on("end", function () {
            console.log("Finished processing");
            return resolve("Finished processing");
        });
        //converts the audio file to the desired frequency and mono channel

        command.audioFrequency(8000).audioChannels(1).output(outputPath).run();
    });
}
