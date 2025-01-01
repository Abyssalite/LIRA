import { writable, type Writable } from "svelte/store";
import type { MousePosition } from "$lib/components/HoverErrorMarkers/types";
import type { AudioRange, WordData } from "./dataStore";

export const isHover = writable(false);
export const modalPosition: Writable<MousePosition> = writable({ x: 0, y: 0 });
export const wordObj: Writable<WordData | AudioRange> = writable();
export const isDelete = writable(false);
