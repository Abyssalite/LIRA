import type { RequestHandler } from "@sveltejs/kit";
import websocket from "ws";
import fs from "fs";

process.on("uncaughtException", (err) => {
    console.error("Unbehandelter Fehler:", err);
});

/**
 * This endpoint sends a .wav file to the Vosk server and returns the result
 *
 * @param {Request} request the request sent to the server
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request }) => {
    const body = await request.json();

    if (body.file) {
        return new Response("No file given", {
            status: 400
        });
    }

    const ws = new websocket("ws://141.57.8.206:2700/");

    ws.on("open", function open() {
        const readStream = fs.createReadStream("static/audio_short.wav");
        readStream.on("data", function (chunk) {
            ws.send(chunk);
        });
        readStream.on("end", function () {
            ws.send(`{"eof" : 1}`);
        });
    });

    ws.on("message", function incoming(data: Buffer) {
        // Konvertiert den Buffer in einen lesbaren String
        const jsonString = data.toString("utf8");
        const jsonData = JSON.parse(jsonString);

        // Verarbeiten die empfangenen Daten
        console.log(jsonData);
    });

    ws.on("close", function close() {
        process.exit();
    });

    return new Response("ok", {
        status: 200,
        headers: { "Content-Type": "application/json" }
    });
};
