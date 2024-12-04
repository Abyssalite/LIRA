import { io, Socket } from "socket.io-client";
import { WEBSOCKET_URL } from "$lib/environment";
import type { SegmentOptions } from "peaks.js";
import { getColor, type WordData } from "./dataStore";

self.onmessage = function (event) {
    const { action, data } = event.data;
    if (action === "loadAudio") loadAudio(data.filePath);
    if (action === "prepareSegments") drawRegion(data.wordDatas);
    if (action === "findMistake") findMistake(data.wordDatas, data.currentWord, data.forward);
};

function drawRegion(wordDatas: WordData[]) {
    const segments: SegmentOptions[] = [];
    wordDatas.forEach((word) => {
        if (word.status === "ok") {
            segments.push({
                id: word.ID,
                startTime: word.start ?? 0,
                endTime: word.start ?? 0,
                editable: false,
                color: getColor(word.status, "wave"),
                borderColor: "#00000000"
            });
        } else {
            segments.push({
                id: word.ID,
                startTime: word.start ?? 0,
                endTime: word.end ?? 0,
                editable: false,
                color: getColor(word.status, "wave")
            });
        }
    });
    self.postMessage({ action: "segmentsPrepared", data: segments });
}

function loadAudio(filePath: string) {
    // Set up WebSocket to receive audio data

    let audioBufferList: ArrayBuffer[] = [];
    let numberOfChunks: number;
    const socket: Socket = io(WEBSOCKET_URL + "?filePath=" + filePath);
    socket.on("connect", () => {
        audioBufferList = [];
        self.postMessage({ action: "updateToast", data: 0 });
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

function findMistake(wordDatas: string[], currentWord: string, forward: boolean) {
    const currentPart = currentWord.split("_");
    const findWord = wordDatas.find((word) => {
        const findPart = word.split("_");
        if (forward) return Number(findPart[0]) > Number(currentPart[0]) && findPart[1] !== "ok";
        else return Number(findPart[0]) < Number(currentPart[0]) && findPart[1] !== "ok";
    });
    if (findWord) {
        self.postMessage({ action: "foundMistake", data: findWord });
    } else {
        self.postMessage({ action: "noMistake", data: "" });
    }
}
