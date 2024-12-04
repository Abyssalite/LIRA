// src/lib/audioStore.ts
import { writable } from "svelte/store";
import type { Writable } from "svelte/store";

export const duration: Writable<number> = writable(0);
