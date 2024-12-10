// src/lib/audioStore.ts
import { get } from "svelte/store";
//import { audioStore } from "$lib/audioStore";
import {
    audioElement,
    audioContext,
    audioBuffer,
    currentTime,
    duration,
    writeBack
} from "../src/lib/audioStore";
//import test, { describe } from "node:test";
//import exp from "node:constants";
import { expect, test } from "vitest";

//mocking the audio API
global.Audio = class {
    src: string;
    constructor() {
        this.src = "";
    }
    play() {
        console.log("Playing audio");
    }
    pause() {
        console.log("Pausing audio");
    }
};

global.AudioContext = class {
    createBuffer() {
        return { dummy: "Buffer" };
    }
    decodeAudioData() {
        return Promise.resolve("Decoded audio data");
    }
    createBufferSource() {
        return { dummy: "source" };
    }
    close() {
        console.log("Closing audio context");
    }
};
//describe("audioStore", () => {
test("initial values", () => {
    expect(get(audioElement)).toBeNull();
    expect(get(audioContext)).toBeNull();
    expect(get(audioBuffer)).toBeNull();
    expect(get(currentTime)).toBe(0);
    expect(get(duration)).toBe(0);
    expect(get(writeBack)).toBe(false);
});

test("audioElement", () => {
    const element = new Audio();
    audioElement.set(element);
    expect(get(audioElement)).toBe(element);
});

test("audioContext", () => {
    const context = new AudioContext();
    audioContext.set(context);
    expect(get(audioContext)).toBe(context);
});

test("audioBuffer", () => {
    const buffer = new Blob();
    audioBuffer.set(buffer);
    expect(get(audioBuffer)).toBe(buffer);
});

test("currentTime", () => {
    currentTime.set(10);
    expect(get(currentTime)).toBe(10);
});

test("duration", () => {
    duration.set(100);
    expect(get(duration)).toBe(100);
});

test("writeBack", () => {
    writeBack.set(true);
    expect(get(writeBack)).toBe(true);
});

test("resetting stores works as espected", () => {
    audioElement.set(null);
    expect(get(audioElement)).toBeNull();

    audioContext.set(null);
    expect(get(audioContext)).toBeNull();

    audioBuffer.set(null);
    expect(get(audioBuffer)).toBeNull();

    currentTime.set(0);
    expect(get(currentTime)).toBe(0);

    duration.set(0);
    expect(get(duration)).toBe(0);

    writeBack.set(false);
    expect(get(writeBack)).toBe(false);
});

//});
