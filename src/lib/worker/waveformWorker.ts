/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { io, Socket } from "socket.io-client";
import { WEBSOCKET_URL } from "$lib/environment";
import type { SegmentOptions } from "peaks.js";
import { type WordColor, type WordData } from "../stores/dataStore";
import type { AudioRange } from "$lib/stores/audioStore";

self.onmessage = function (event) {
    const { action, data } = event.data;
    if (action === "loadAudio") loadAudio(data.filePath);
    if (action === "prepareSegments") {
        drawRegion(data.wordDatas, data.audioErrors, data.colors);
    }
    if (action === "findMistake")
        findMistake(data.audioErrors, data.wordDatas, data.currentWord, data.forward);
};

// Segment-Zeichnung mit den aktuellen Farben
function drawRegion(
    wordDatas: Map<string, WordData>,
    audioErrors: Map<string, AudioRange>,
    colors: WordColor
) {
    const segments: SegmentOptions[] = [];

    // Regionen basierend auf wordDatas hinzufügen
    wordDatas.forEach((values) => {
        const color = getColorFromStatus(values.status, colors); // Verwende gespeicherte Farben

        if (values.status === "ok") {
            //ok is need to sync bettween waveform and textView
            segments.push({
                id: values.ID,
                startTime: values.start ?? 0,
                endTime: values.start ?? 0,
                editable: false,
                color: color,
                borderColor: "#0000"
            });
        } else {
            segments.push({
                id: values.ID,
                startTime: values.start ?? 0,
                endTime: values.end ?? 0,
                editable: false,
                color: color,
                borderColor: "#fff4"
            });
        }
    });

    // Regionen basierend auf audioErrorsData hinzufügen
    audioErrors.forEach((error) => {
        const color = getColorFromStatus("audioErrors", colors); // Farbe für Audio-Fehler holen
        if (error.status !== "ok") {
            segments.push({
                id: error.ID, // Eindeutige ID für jeden Fehler
                startTime: error.start,
                endTime: error.end,
                editable: false,
                color: color,
                borderColor: "#fff4"
            });
        }
    });

    // Segmente an die Hauptlogik übergeben
    self.postMessage({ action: "segmentsPrepared", data: segments });
}

// Hole die richtige Farbe basierend auf dem Status
function getColorFromStatus(status: string, colors: WordColor): string {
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
            return "#0000"; // Standardfarbe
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

function findMistake(
    audioErrors: Map<string, AudioRange>,
    wordDatas: Map<string, WordData>,
    currentWord: number,
    forward: boolean
) {
    // Nur Wörter mit Fehlerstatus
    const wordArr = Array.from(wordDatas.values()).filter((word) => word.status !== "ok");
    const errorArr = Array.from(audioErrors.values()).filter((word) => word.status !== "ok");

    const findArray = forward
        ? [...wordArr, ...errorArr].sort((a, b) => (a.start ?? 0) - (b.start ?? 0))
        : [...wordArr, ...errorArr].sort((a, b) => (a.start ?? 0) - (b.start ?? 0)).reverse();

    const findWord = findArray.find((word) => {
        if (forward) return word.start && word.start > currentWord;
        else return word.start && word.start < currentWord && word.end <= currentWord;
    });

    if (findWord) self.postMessage({ action: "foundMistake", data: findWord });
    else self.postMessage({ action: "noMistake" });
}
