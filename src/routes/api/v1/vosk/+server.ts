/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import type { RequestHandler } from "@sveltejs/kit";
import fs from "fs";
import Ffmpeg, { type FfprobeData } from "fluent-ffmpeg";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";
import ffprobePath from "@ffprobe-installer/ffprobe";
import WebSocketa from "websocket";
import { URL } from "url";
import { SVELTE_URL, VOSK_URL } from "$lib/environment";

process.on("uncaughtException", (err) => {
    console.error("Unbehandelter Fehler:", err);
});

const { client } = WebSocketa;

/**
 * This endpoint returns the progress of the transcription of a .wav file
 *
 * @param {Request} request the request sent to the server
 * @returns {Response} the response code including message from the server
 */
export const GET: RequestHandler = ({ url }) => {
    const { searchParams } = new URL(url);
    const file = searchParams.get("file");

    if (!file) {
        return new Response(
            JSON.stringify({
                conversion: -1,
                transcription: 0
            }),
            {
                status: 400
            }
        );
    }

    const filePath = "uploads/" + file.replace(".wav", "_progress.json");

    if (!fs.existsSync(filePath)) {
        return new Response(
            JSON.stringify({
                conversion: 0,
                transcription: 0
            }),
            {
                status: 200
            }
        );
    }

    const data = fs.readFileSync(filePath);

    return new Response(data, {
        status: 200
    });
};

/**
 * This endpoint sends a .wav file to the Vosk server and returns the result
 *
 * @param {Request} request the request sent to the server
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request, fetch }) => {
    const body = await request.json();

    if (!body.file) {
        return new Response("No file given", {
            status: 400
        });
    }

    const filePath = "uploads/" + body.file;
    const compressedFilePath = filePath.replace(".wav", "_compressed_8000.wav");

    fs.writeFileSync(
        filePath.replace(".wav", "_progress.json"),
        JSON.stringify({
            conversion: 0,
            transcription: 0
        })
    );

    if (!fs.existsSync(compressedFilePath)) {
        await convertAudio(filePath, compressedFilePath);
        await convertAudio(filePath, filePath.replace(".wav", ".mp3"));

        // Send request to audio-errors endpoint
        await fetch(SVELTE_URL + "/api/v1/audio-errors", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ file: filePath.replace(".wav", ".mp3") })
        });

        // Send request to audiowaveform endpoint
        await fetch(SVELTE_URL + "/api/v1/audiowaveform", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                inputFile: filePath,
                outputFile: filePath.replace(".wav", "_audiowaveform.json")
            })
        });
    }

    const audioLength = await getAudioDuration(filePath);
    let startTime = 0;
    let result = "[";

    console.log("Connecting to WebSocket server " + VOSK_URL);
    const ws = new client();
    ws.on("connect", (connection) => {
        console.log("WebSocket client connected");
        console.log("Reading file");

        const pingInterval = setInterval(function () {
            console.log("Sending ping to server...");
            connection.send(JSON.stringify({ type: "ping" }));
        }, 5000); // Sende alle 5 Sekunden einen Ping

        const readStream = fs.createReadStream(compressedFilePath);
        readStream.on("data", function (chunk) {
            if (connection.connected) {
                connection.send(chunk);
            }
        });

        readStream.on("end", function () {
            if (connection.connected) {
                connection.send(`{"eof" : 1}`);
                console.log("All data sent");
                startTime = new Date().getTime();
            }
        });

        connection.on("error", function (error) {
            console.error("WebSocket connection error:", error);
        });

        connection.on("close", function () {
            void (async () => {
                console.warn("WebSocket connection closed");
                clearInterval(pingInterval);
                fs.writeFileSync(filePath.replace(".wav", ".json"), result.slice(0, -1) + "]");

                console.log(
                    "Transkription beendet nach " +
                        (new Date().getTime() - startTime) / 1000 +
                        " Sekunden"
                );

                fs.writeFileSync(
                    filePath.replace(".wav", "_progress.json"),
                    JSON.stringify({
                        conversion: 100,
                        transcription: 100
                    })
                );

                const projectName = filePath.split("/")[1];
                const audioSessionName = filePath.split("/")[2];
                const file = filePath.split("/")[3];

                try {
                    const mergResponse = await fetch(`${SVELTE_URL}/api/v1/wordMerge`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            audio: filePath.split("uploads/")[1].replace(".wav", ".json"),
                            skript: projectName + "/skript.txt"
                        })
                    });
                    if (!mergResponse.ok) {
                        throw new Error(
                            `Error with word merge: ${mergResponse.status} ${mergResponse.statusText}`
                        );
                    }

                    const wordMergeData = await mergResponse.json();
                    const compResponse = await fetch(`${SVELTE_URL}/api/v1/comparator`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            audio: wordMergeData.result,
                            skript: wordMergeData.skriptWords
                        })
                    });
                    if (!compResponse.ok) {
                        throw new Error(
                            `Error with comparator: ${compResponse.status} ${compResponse.statusText}`
                        );
                    }
                    const comparatorData = await compResponse.json();

                    fs.writeFileSync(
                        "uploads/" + projectName + "/" + audioSessionName + "/comparator.json",

                        JSON.stringify(comparatorData, null, 2),
                        "utf-8"
                    );

                    const silResponse = await fetch(`${SVELTE_URL}/api/v1/silenceAnalysis`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            projectName: projectName,
                            audioSessionName: audioSessionName,
                            file: file
                        })
                    });
                    if (!silResponse.ok) {
                        throw new Error(
                            `Error with silence analysis: ${silResponse.status} ${silResponse.statusText}`
                        );
                    }
                } catch (error) {
                    const errorString = error as string;
                    console.error(`Error with the transcript: ${errorString}`);
                }
            })();
        });

        connection.on("message", (message) => {
            if (message.type === "utf8") {
                const jsonString = message.utf8Data;
                const jsonData = JSON.parse(jsonString);

                if (jsonData.partial || !jsonData.result || jsonData.result.length == 0) return;

                result += jsonString + ",";
                fs.writeFileSync(filePath.replace(".wav", ".json"), result.slice(0, -1) + "]");

                const lastResult = jsonData.result.pop();

                const percentage = Math.min((lastResult.end / audioLength) * 100, 100);

                console.log(jsonData.text);
                console.log("Fortschritt: " + percentage.toFixed(2) + "%");

                fs.writeFileSync(
                    filePath.replace(".wav", "_progress.json"),
                    JSON.stringify({
                        conversion: 100,
                        transcription: percentage
                    })
                );
            }
        });
    });
    ws.connect(VOSK_URL);

    return new Response("ok", {
        status: 200,
        headers: { "Content-Type": "application/json" }
    });
};

/**
 * Converts the input audio file to a new file with a frequency of 8000 for the Vosk server.
 *
 * @param inputPath - The path of the input audio file.
 * @param outputPath - The path of where the converted audio file should be saved.
 */
async function convertAudio(inputPath: string, outputPath: string): Promise<string> {
    try {
        const totalDuration = await getAudioDuration(inputPath);
        console.log("Total duration to process: " + totalDuration);

        const command = Ffmpeg(inputPath).setFfmpegPath(ffmpegPath.path);

        await new Promise<void>((resolve, reject) => {
            command
                .on("error", function (err: Error) {
                    console.log("An error occurred: " + err.message);
                    reject(new Error("An error occurred: " + err.message));
                })
                .on("end", function () {
                    console.log("Finished processing");
                    fs.writeFileSync(
                        inputPath.replace(".wav", "_progress.json"),
                        JSON.stringify({
                            conversion: 100,
                            transcription: 0
                        })
                    );
                    resolve();
                })
                .on("progress", function (progress) {
                    const currentTimeInSeconds = progress.timemark
                        .split(":")
                        .reduce((acc: number, time: string) => 60 * acc + +time, 0);
                    const percent = (currentTimeInSeconds / totalDuration) * 100;
                    console.log(`Progress: ${percent.toFixed(2)}%`);
                    fs.writeFileSync(
                        inputPath.replace(".wav", "_progress.json"),
                        JSON.stringify({
                            conversion: progress.percent,
                            transcription: 0
                        })
                    );
                });

            command.addOption("-timeout", "0");

            if (outputPath.endsWith(".wav")) {
                command.audioFrequency(8000).audioChannels(1).output(outputPath).run();
            } else {
                command.output(outputPath).run();
            }
        });

        return "Finished processing";
    } catch (err) {
        console.error("Error converting audio:", err);
        throw err;
    }
}

// Funktion, um die Länge der Audio herauszufinden
function getAudioDuration(inputPath: string): Promise<number> {
    const command = Ffmpeg(inputPath)
        .setFfmpegPath(ffmpegPath.path)
        .setFfprobePath(ffprobePath.path);

    command.addOption("-timeout", "0");

    return new Promise((resolve, reject) => {
        command.ffprobe(function (err: Error, metadata: FfprobeData) {
            if (err) {
                reject(err);
            } else {
                resolve(metadata.format.duration ?? -1);
            }
        });
    });
}
