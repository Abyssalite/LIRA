import { writable, type Writable } from "svelte/store";
import type { position } from "$lib/components/HoverErrorMarkers/types";
import type { WordData } from "./dataStore";

export const isHover = writable(false);
export const modalPosition: Writable<position> = writable({ x: 0, y: 0 });
export const wordObj: Writable<WordData> = writable();
export const isDelete = writable(false);
