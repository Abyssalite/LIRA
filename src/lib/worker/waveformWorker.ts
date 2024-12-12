/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { io, Socket } from "socket.io-client";
import { WEBSOCKET_URL } from "$lib/environment";
import type { SegmentOptions } from "peaks.js";
import type { WordData } from "../dataStore";

let colors: Record<string, string> = {}; // Speicher für Farben

self.onmessage = function (event) {
    const { action, data } = event.data;
    if (action === "initializeColors") {
        initializeColors(data); // Farben initialisieren
    }
    if (action === "loadAudio") loadAudio(data.filePath);
    if (action === "prepareSegments") {
        drawRegion(data.wordDatas, data.audioErrorsData || []);
    }
    if (action === "findMistake") findMistake(data.wordDatas, data.currentWord, data.forward);
};

// Initialisiere Farben im Worker
function initializeColors(newColors: Record<string, string>) {
    colors = newColors; // Speichere Farben
    console.log("Farben initialisiert:", colors);
}

// Segment-Zeichnung mit den aktuellen Farben
function drawRegion(
    wordDatas: Map<string, WordData>,
    audioErrorsData: { startTime: number; endTime: number; value: number }[]
) {
    const segments: SegmentOptions[] = [];

    // Regionen basierend auf wordDatas hinzufügen
    wordDatas.forEach((values) => {
        const color = getColorFromStatus(values.status); // Verwende gespeicherte Farben

        if (values.status === "ok") {
            //ok is need to sync bettween waveform and textView
            segments.push({
                id: values.ID,
                startTime: values.start ?? 0,
                endTime: values.start ?? 0,
                editable: false,
                color: color,
                borderColor: "#aaa0"
            });
        } else {
            segments.push({
                id: values.ID,
                startTime: values.start ?? 0,
                endTime: values.end ?? 0,
                editable: false,
                color: color,
                borderColor: "#aaaa"
            });
        }
    });

    // Regionen basierend auf audioErrorsData hinzufügen
    audioErrorsData.forEach((error, index) => {
        const color = getColorFromStatus("audioErrors"); // Farbe für Audio-Fehler holen
        segments.push({
            id: `audio-errors_${index}`, // Eindeutige ID für jeden Fehler
            startTime: error.startTime / 1000,
            endTime: error.endTime / 1000,
            editable: false,
            color: color,
            borderColor: "#aaaa"
        });
        console.log("Audio-Fehler-Segment:", {
            id: `audio-errors_${index}`,
            startTime: error.startTime / 1000,
            endTime: error.endTime / 1000,
            editable: false,
            color: color,
            borderColor: "#aaaa"
        });
    });

    // Segmente an die Hauptlogik übergeben
    self.postMessage({ action: "segmentsPrepared", data: segments });
}

// Hole die richtige Farbe basierend auf dem Status
function getColorFromStatus(status: string): string {
    switch (status) {
        case "wrong in audio":
            return colors.audioWrong ?? "#CB0700"; // Fallback zu default
        case "extra in audio":
            return colors.audioExtra ?? "#0094c6";
        case "missing in audio":
            return colors.audioMissing ?? "#E312AB";
        case "silence":
            return colors.audioSilence ?? "#56385D";
        case "audioErrors":
            return colors.audioErrors ?? "#CB070088";
        default:
            return "transparent"; // Standardfarbe
    }
}

function loadAudio(filePath: string) {
    // Set up WebSocket to receive audio data

    let audioBufferList: ArrayBuffer[] = [];
    let numberOfChunks: number;
    const socket: Socket = io(WEBSOCKET_URL + "?filePath=" + filePath);
    socket.on("connect", () => {
        audioBufferList = [];
        self.postMessage({ action: "updateToast", data: 0.1 });
        console.log("Socket connected");
        socket.emit("request-audio");
    });
    socket.on("num-data", (num) => {
        numberOfChunks = num;
    });
    socket.on("audio-chunk", (chunk) => {
        audioBufferList.push(chunk);
        const audioBlob = new Blob(audioBufferList, { type: "audio/webm" });
        console.log(audioBufferList.length);
        self.postMessage({ action: "updateToast", data: audioBufferList.length / numberOfChunks });
        if (numberOfChunks === audioBufferList.length) {
            self.postMessage({ action: "audioPrepared", data: URL.createObjectURL(audioBlob) });
        }
    });
    socket.on("disconnect", () => {
        audioBufferList = [];
        console.log("Client disconnected");
    });
}

function findMistake(wordDatas: Map<string, WordData>, currentWord: number, forward: boolean) {
    const wordArr = forward
        ? Array.from(wordDatas.values())
        : Array.from(wordDatas.values()).reverse();
    const findWord = wordArr.find((word) => {
        if (forward) return word.start && word.start > currentWord && word.status !== "ok";
        else return word.start && word.start < currentWord && word.status !== "ok";
    });
    if (findWord) self.postMessage({ action: "foundMistake", data: findWord });
    else self.postMessage({ action: "noMistake" });
}
