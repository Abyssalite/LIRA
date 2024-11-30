// src/lib/audioStore.ts
import { writable } from "svelte/store";
import type { Writable } from "svelte/store";

export const currentTime: Writable<number> = writable(0);
export const duration: Writable<number> = writable(0);
export const writeBack: Writable<boolean> = writable(false);
export const currentMarkerX = writable(0);
