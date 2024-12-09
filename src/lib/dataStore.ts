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
export const filteredWords = writable<Map<string, WordData>>(new Map());
export const currentWord = writable<string>("");
export const isReady = writable(false);

// Color variables of mistakes
export const audioWrong = writable("#CB0700");
export const audioExtra = writable("#0094c6");
export const audioMissing = writable("#E312AB");
export const audioSilence = writable("#56385D");
export const audioErrors = writable("#CB070088");
export const audioErrorsData = writable<{ startTime: number; endTime: number; value: number }[]>(
    []
);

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
                item.status === "missing in audio"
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

export async function loadAudioErrors(
    filePath: string
): Promise<{ startTime: number; endTime: number; value: number }[]> {
    try {
        // Konvertiere .wav in .mp3, falls nötig
        if (filePath.endsWith(".wav")) {
            filePath = filePath.replace(".wav", ".mp3");
            console.log("Dateipfad wurde angepasst auf:", filePath);
        }

        // Überprüfe, ob der Dateipfad auf .mp3 endet
        if (!filePath.endsWith(".mp3")) {
            throw new Error("Der Dateipfad muss auf eine .mp3-Datei zeigen.");
        }

        // Anfrage vorbereiten
        const url = `${SVELTE_URL}/api/v1/audio-errors?file=${encodeURIComponent(filePath)}`;
        console.log("Fetching audio errors from:", url);

        const response = await fetch(url);

        if (!response.ok) {
            console.error(
                "Fehler beim Abrufen der Audiofehler:",
                response.status,
                response.statusText
            );
            return [];
        }

        const data = await response.json();
        console.log("Geladene Audiofehlerdaten:", data);

        return data as { startTime: number; endTime: number; value: number }[];
    } catch (error) {
        console.error("Fehler beim Laden der Audiofehlerdaten:", error);
        return [];
    }
}
