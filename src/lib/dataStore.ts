// src/lib/dataStore.ts
import { writable } from "svelte/store";
import { SVELTE_URL } from "$lib/environment";

// Define the WordData interface centrally
export interface WordData {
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

// Function to select color based on status
export function getColor(status: string, context: "heatmap" | "textview" = "heatmap"): string {
    if (context === "textview") {
        switch (status) {
            case "wrong in audio":
                return "#CB0700";
            case "extra in audio":
                return "#0094c6";
            case "missing in audio":
                return "#E312AB";
            case "silence":
                return "rgba(86, 56, 93, 0.5)";
            default:
                return "#black";
        }
    } else {
        switch (status) {
            case "wrong in audio":
                return "#CB0700";
            case "extra in audio":
                return "#0094c6";
            case "missing in audio":
                return "#E312AB";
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
