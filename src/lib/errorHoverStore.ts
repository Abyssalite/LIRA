import { writable, type Writable } from "svelte/store";
import type { position, WordData } from "$lib/components/HoverErrorMarkers/types";

export const isHover = writable(false);
export const regionID: Writable<string> = writable("");
export const modalPosition: Writable<position> = writable({ x: 0, y: 0 });
export const wordObj: Writable<WordData> = writable();
export const isDelete = writable(false);
