// src/lib/audioStore.ts
import { writable } from "svelte/store";
import { SVELTE_URL } from "$lib/environment";
import type { Writable } from "svelte/store";

export const duration: Writable<number> = writable(0);

export interface AudioRange {
    ID: string;
    start: number; // milliseconds
    end: number; // milliseconds
    status: string;
    value?: number;
}

// Audio errors data
export const audioErrorsData = writable<Map<string, AudioRange>>(new Map());

/**
 * Fetch audio error data.
 * @param filePath - The path to the audio file.
 * @returns A promise resolving to the audio error data.
 */
export async function loadAudioErrors(filePath: string, fileName: string): Promise<void> {
    try {
        const fileParts = filePath.split("/");
        if (fileParts.length < 2) {
            throw new Error("Fehler: Dateipfad ist nicht korrekt");
        }

        const fileDir = fileParts.slice(0, -1).join("/");
        const file = fileParts[fileParts.length - 1] || fileName; // Verwende fileName als Fallback

        const fullPath = `${fileDir}/${file}`; // Erstelle den vollständigen Pfad
        console.log("Vollständiger Dateipfad für Anfrage:", fullPath);

        const response = await fetch(
            `${SVELTE_URL}/api/v1/audio-errors?file=${encodeURIComponent(fullPath)}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                },
                mode: "cors"
            }
        );

        if (!response.ok) {
            throw new Error(
                `Error loading audio error data: ${response.status} ${response.statusText}`
            );
        }

        const contentType = response.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
            throw new Error(`Fehler: Unerwartetes Antwortformat: ${contentType}`);
        }

        const data: AudioRange[] = await response.json();
        console.log("Antwort-Text:", data);

        audioErrorsData.set(new Map(data.map((obj) => [obj.ID, obj])));
    } catch (error) {
        const errorString = error as string;
        throw new Error(`Fehler beim Laden der Fehlerdaten:: ${errorString}`);
    }
}
