// src/lib/dataStore.ts
import { writable, get } from "svelte/store";
import { SVELTE_URL } from "$lib/environment";

// Define the WordData interface centrally
export interface WordData {
    ID: string;
    word?: string;
    status: string;
    similarity?: number;
    comparedTo?: string;
    start?: number;
    end?: number;
}

// Shared store for filtered words
export const filteredWords = writable<Map<string, WordData>>(new Map());
export const currentWord = writable<string>("");
export const isReady = writable(false);

// Color variables of mistakes
export const audioWrong = writable("#CB0700");
export const audioExtra = writable("#0094c6");
export const audioMissing = writable("#E312AB");
export const silence = writable("#a06cd5");

// Function to set different colors for color picker
export function updateColor(status: string, color: string) {
    switch (status) {
        case "audioWrong":
            audioWrong.set(color);
            saveColor("audioWrong", color);
            console.log("Set audioWrong color:", color); // Debug log
            break;
        case "audioExtra":
            audioExtra.set(color);
            saveColor("audioExtra", color);
            console.log("Set audioExtra color:", color); // Debug log
            break;
        case "audioMissing":
            audioMissing.set(color);
            saveColor("audioMissing", color);
            console.log("Set audioMissing color:", color); // Debug log
            break;
        case "silence":
            silence.set(color);
            saveColor("silence", color);
            console.log("Set silence color:", color); // Debug log
            break;
    }
}

// Save color to local storage
function saveColor(status: string, color: string) {
    localStorage.setItem(status, color);
}

// Function to select color based on status
export function getColor(status: string, context: "heatmap" | "textview" | "wave"): string {
    if (context === "textview") {
        switch (status) {
            case "wrong in audio":
                return get(audioWrong);
            case "extra in audio":
                return get(audioExtra);
            case "missing in audio":
                return get(audioMissing);
            case "silence":
                return get(silence);
            default:
                return "#black";
        }
    } else {
        switch (status) {
            //Unify color getter for heatmap and audioWave
            case "wrong in audio":
                return get(audioWrong) + (context == "heatmap" ? "" : "88");
            case "extra in audio":
                return get(audioExtra) + (context == "heatmap" ? "" : "88");
            case "missing in audio":
                return get(audioMissing) + (context == "heatmap" ? "" : "88");
            case "silence":
                return get(silence) + (context == "heatmap" ? "" : "88");
            case "ok":
                return "rgba(0, 0, 0, 0)";
            default:
                return "#f9fafb";
        }
    }
}

// Function to fetch JSON data
export async function loadWordData(projectPath: string): Promise<void> {
    try {
        const url = `${SVELTE_URL}/api/v1/fileManager/getJSON`;
        const response = await fetch(url, {
            method: "POST",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ projectPath: projectPath })
        });
        if (!response.ok) throw new Error("Network response was not ok");

        const data: WordData[] = (await response.json()) as WordData[];
        const filtered = data.filter(
            (item) =>
                item.status === "ok" ||
                item.status === "extra in audio" ||
                item.status === "wrong in audio" ||
                item.status === "missing in audio" ||
                item.status === "silence"
        );
        filteredWords.set(new Map(filtered.map((obj) => [obj.ID, obj])));
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Error loading JSON data: ${error.message}`);
        } else {
            throw new Error("Error loading JSON data: unknown error");
        }
    }
}
