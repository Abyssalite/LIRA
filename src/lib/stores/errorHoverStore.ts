import { writable, type Writable } from "svelte/store";
import type { WordData } from "./dataStore";
import type { AudioRange } from "./audioStore";

export interface MousePosition {
    x: number;
    y: number;
}

export interface Comments {
    ID: number;
    Comment: string;
}

export const isHover = writable(false);
export const modalPosition: Writable<MousePosition> = writable({ x: 0, y: 0 });
export const wordObj: Writable<WordData | AudioRange> = writable();
export const isDelete = writable(false);
