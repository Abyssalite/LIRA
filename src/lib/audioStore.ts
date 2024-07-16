// src/lib/audioStore.ts
import { writable } from "svelte/store";
import type { Writable } from "svelte/store";

export const audioElement = writable<HTMLAudioElement | null>(null);
export const audioContext = writable<AudioContext | null>(null);
export const audioBuffer = writable<Blob | null>(null);
export const currentTime: Writable<number> = writable(0);
export const duration: Writable<number> = writable(0);
export const writeBack: Writable<boolean> = writable(false);
