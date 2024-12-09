import { io, Socket } from "socket.io-client";
import { WEBSOCKET_URL } from "$lib/environment";
import type { SegmentOptions } from "peaks.js";
import { getColor, type WordData } from "../dataStore";
//import { duration } from "./audioStore";

self.onmessage = function (event) {
    const { action, data } = event.data;

    if (action === "prepareSegments") {
        const wordDatas = data.wordDatas;
        const audioErrors = data.audioErrors ?? []; // Fallback zu leerem Array
        drawRegion(wordDatas, audioErrors);
    }
};

function drawRegion(
    wordDatas: Map<string, WordData>,
    audioErrors: { startTime: number; endTime: number }[]
) {
    const segments: SegmentOptions[] = [];

    // Iteriere durch die wordDatas und füge Segmente hinzu
    wordDatas.forEach((values) => {
        const isOk = values.status === "ok";
        segments.push({
            id: values.ID,
            startTime: values.start ?? 0,
            endTime: isOk ? (values.start ?? 0) : (values.end ?? 0),
            editable: false,
            color: getColor(values.status, "wave"),
            borderColor: isOk ? "#0000" : "#aaaa"
        });
    });

    // Füge die Audiofehler hinzu
    audioErrors.forEach((error, index) => {
        segments.push({
            id: `error-${index}`,
            startTime: error.startTime / 1000, // Fehlerzeiten in Sekunden konvertieren
            endTime: error.endTime / 1000,
            editable: false,
            color: getColor("audioErrors", "wave"),
            borderColor: "#ff0000"
        });
    });

    // Sende die vorbereiteten Segmente zurück
    self.postMessage({ action: "segmentsPrepared", data: segments });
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
