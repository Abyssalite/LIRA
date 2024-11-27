// src/lib/dataStore.ts
import { writable, get } from "svelte/store";
import { SVELTE_URL } from "$lib/environment";

// Define the WordData interface centrally
export interface WordData {
    ID: string;
    word: string;
    status: string;
    similarity?: number;
    comparedTo?: string;
    start?: number;
    end?: number;
}

// Shared store for filtered words
export const filteredWords = writable<WordData[]>([]);
export const currentWord = writable<string>("");

// Color variables of mistakes
export const audioWrong = writable("#CB0700");
export const audioExtra = writable("#0094c6");
export const audioMissing = writable("#E312AB");
export const audioSilence = writable("#56385D");
export const audioErrors = writable("#CB070088");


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
        case "audioSilence":
            audioSilence.set(color);
            saveColor("audioSilence", color);
            console.log("Set audioSilence color:", color); // Debug log
            break;
        case "audioErrors":
            audioErrors.set(color);
            saveColor("audioErrors", color);
            console.log("Set audioErrors color:", color); // Debug log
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
                return "rgba(86, 56, 93, 0.5)";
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
                return "rgba(86, 56, 93, 0.5)";
            case "audioErrors":
                return "rgba(203, 7, 0, 0.5)";
            case "ok":
                return "rgba(0, 0, 0, 0)";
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
        return filtered;
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Error loading JSON data: ${error.message}`);
        } else {
            throw new Error("Error loading JSON data: unknown error");
        }
    }
}

export async function loadAudioErrors(
    projectName: string,
    sessionName: string
): Promise<{ startTime: number; endTime: number; value: number }[]> {
    try {
        const url = `${SVELTE_URL}/api/v1/audio-errors`;
        console.log("Fetching audio errors from API:", url);

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projektName: projectName, aufnahmeTag: sessionName })
        });

        if (!response.ok) {
            throw new Error(`Network response was not ok: ${response.status}`);
        }

        const data: { startTime: number; endTime: number; value: number }[] = await response.json();
        console.log("Audio errors loaded:", data);
        return data;
    } catch (error) {
        console.error("Error fetching audio errors:", error);
        return []; // Leere Liste zurückgeben, um Abstürze zu vermeiden
    }
}
