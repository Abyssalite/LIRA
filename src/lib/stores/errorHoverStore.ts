import { writable, type Writable } from "svelte/store";
import type { WordData } from "./dataStore";
import type { AudioRange } from "./audioStore";

export interface MousePosition {
    x: number;
    y: number;
}

export interface Comments {
    ID: string;
    Comment: string;
}

export const hoverTuple: Writable<[boolean, MousePosition, WordData | AudioRange]> = writable([
    false,
    { x: 0, y: 0 },
    {} as WordData | AudioRange
]);

export const deleteTuple: Writable<[boolean, string]> = writable([false, ""]);
