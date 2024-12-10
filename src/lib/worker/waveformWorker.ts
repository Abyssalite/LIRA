import { io, Socket } from "socket.io-client";
import { WEBSOCKET_URL } from "$lib/environment";
import type { SegmentOptions } from "peaks.js";
import { getColor, type WordData } from "../dataStore";
//import { duration } from "./audioStore";

self.onmessage = function (event) {
    const { action, data } = event.data;
    if (action === "loadAudio") loadAudio(data.filePath);
    if (action === "prepareSegments") drawRegion(data.wordDatas);
    if (action === "findMistake") findMistake(data.wordDatas, data.currentWord, data.forward);
};

function drawRegion(wordDatas: Map<string, WordData>) {
    const segments: SegmentOptions[] = [];
    wordDatas.forEach((values) => {
        if (values.status === "ok") {
            segments.push({
                id: values.ID,
                startTime: values.start ?? 0,
                endTime: values.start ?? 0,
                editable: false,
                color: getColor(values.status, "wave"),
                borderColor: "#0000"
            });
        } else {
            segments.push({
                id: values.ID,
                startTime: values.start ?? 0,
                endTime: values.end ?? 0,
                editable: false,
                color: getColor(values.status, "wave"),
                borderColor: "#aaaa"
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
