// src/lib/dataStore.ts
import { writable, get } from "svelte/store";
import { SVELTE_URL } from "$lib/environment";

// Define the WordData interface centrally
export interface WordData {
    ID: number;
    word: string;
    status: string;
    similarity?: number;
    comparedTo?: string;
    start?: number;
    end?: number;
}

// Shared store for filtered words
export const filteredWords = writable<WordData[]>([]);
export const wordDataStore = writable<WordData[]>([]);

// Color variables of mistakes
export const audio_wrong = writable("#CB0700");
export const audio_extra = writable("#0094c6");
export const audio_missing = writable("#E312AB");

// Function to set different colors for color picker
export function updateColor(status: string, color: string) {
    switch (status) {
        case "audio_wrong":
            audio_wrong.set(color);
            saveColor("audio_wrong", color);
            console.log("Set audio_wrong color:", color); // Debug log
            break;
        case "audio_extra":
            audio_extra.set(color);
            saveColor("audio_extra", color);
            console.log("Set audio_extra color:", color); // Debug log
            break;
        case "audio_missing":
            audio_missing.set(color);
            saveColor("audio_missing", color);
            console.log("Set audio_missing color:", color); // Debug log
            break;
    }
}

// Save color to local storage
function saveColor(status: string, color: string) {
    localStorage.setItem(status, color);
}

// Function to select color based on status
export function getColor(status: string, context: "heatmap" | "textview" = "heatmap"): string {
    if (context === "textview") {
        switch (status) {
            case "wrong in audio":
                return get(audio_wrong);
            case "extra in audio":
                return get(audio_extra);
            case "missing in audio":
                return get(audio_missing);
            case "silence":
                return "rgba(86, 56, 93, 0.5)";
            default:
                return "#black";
        }
    } else {
        switch (status) {
            case "wrong in audio":
                return get(audio_wrong);
            case "extra in audio":
                return get(audio_extra);
            case "missing in audio":
                return get(audio_missing);
            case "silence":
                return "rgba(86, 56, 93, 0.5)";
            default:
                return "#f9fafb";
        }
    }
}

// Function to fetch JSON data
export async function loadWordData(projectName: string, sessionName: string): Promise<WordData[]> {
    try {
        const url = `${SVELTE_URL}/api/v1/fileManager/getJSON`;
        const response = await fetch(url, {
            method: "POST",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ aufnahmeTag: sessionName, projektName: projectName })
        });
        if (!response.ok) throw new Error("Network response was not ok");

        const data: WordData[] = (await response.json()) as WordData[];
        const filtered = data.filter(
            (item) =>
                item.status === "ok" ||
                item.status === "extra in audio" ||
                item.status === "wrong in audio" ||
                item.status === "missing in audio"
        );

        filteredWords.set(filtered);
        return filtered;
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Error loading JSON data: ${error.message}`);
        } else {
            throw new Error("Error loading JSON data: unknown error");
        }
    }
}
