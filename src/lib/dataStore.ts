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
export const audioWrong = writable("#CB070088"); // Mit Transparenz
export const audioExtra = writable("#0094c688");
export const audioMissing = writable("#E312AB88");
export const audioSilence = writable("#56385D88");
export const audioErrors = writable("#CB070088");

// Audio errors data
export const audioErrorsData = writable<{ startTime: number; endTime: number; value: number }[]>(
    []
);

/**
 * Helper function to ensure transparency is applied to a color.
 * @param color - Hex color string (e.g., "#FF0000").
 * @param alpha - Alpha value as a hex string (default: "88").
 * @returns Hex color with transparency (e.g., "#FF000088").
 */
function applyTransparency(color: string, alpha = "88"): string {
    return color.length === 7 ? color + alpha : color;
}

/**
 * Loads saved colors from localStorage and applies them to the stores.
 */
export function loadSavedColors() {
    const colors = {
        audioWrong: localStorage.getItem("audioWrong") ?? "#CB070088",
        audioExtra: localStorage.getItem("audioExtra") ?? "#0094c688",
        audioMissing: localStorage.getItem("audioMissing") ?? "#E312AB88",
        audioSilence: localStorage.getItem("audioSilence") ?? "#56385D88",
        audioErrors: localStorage.getItem("audioErrors") ?? "#CB070088"
    };

    audioWrong.set(colors.audioWrong);
    audioExtra.set(colors.audioExtra);
    audioMissing.set(colors.audioMissing);
    audioSilence.set(colors.audioSilence);
    audioErrors.set(colors.audioErrors);
}

/**
 * Updates a specific color and ensures transparency is applied before saving.
 * @param status - The status key to update (e.g., "audioWrong").
 * @param color - The new color value.
 */
export function updateColor(status: string, color: string) {
    const transparentColor = applyTransparency(color); // Transparenz sicherstellen

    switch (status) {
        case "audioWrong":
            audioWrong.set(transparentColor);
            saveColor("audioWrong", transparentColor);
            break;
        case "audioExtra":
            audioExtra.set(transparentColor);
            saveColor("audioExtra", transparentColor);
            break;
        case "audioMissing":
            audioMissing.set(transparentColor);
            saveColor("audioMissing", transparentColor);
            break;
        case "audioSilence":
            audioSilence.set(transparentColor);
            saveColor("audioSilence", transparentColor);
            break;
        case "audioErrors":
            audioErrors.set(transparentColor);
            saveColor("audioErrors", transparentColor);
            break;
    }

    console.log(`Updated color for ${status}: ${transparentColor}`);
}

/**
 * Saves a color to localStorage.
 * @param status - The status key to save (e.g., "audioWrong").
 * @param color - The color value to save.
 */
function saveColor(status: string, color: string) {
    localStorage.setItem(status, color);
}

/**
 * Retrieves the color for a given status and context.
 * @param status - The status key (e.g., "wrong in audio").
 * @param context - The context where the color is used ("heatmap" | "textview" | "wave").
 * @returns The color as a string.
 */
export function getColor(status: string, context: "heatmap" | "textview" | "wave"): string {
    const colorMap: Record<string, string> = {
        "wrong in audio": get(audioWrong),
        "extra in audio": get(audioExtra),
        "missing in audio": get(audioMissing),
        silence: "rgba(86, 56, 93, 0.5)", // Statisch
        audioErrors: get(audioErrors),
        ok: "#000000" // Statisch
    };

    const baseColor = colorMap[status] ?? "#f9fafb"; // Fallback-Farbe

    // Transparenz nur für heatmap und wave hinzufügen
    if (context !== "textview" && baseColor.length === 7) {
        return applyTransparency(baseColor, "88");
    }

    return baseColor;
}

/**
 * Fetch JSON data for the word list and filter it based on status.
 * @param projectPath - The path to the project.
 */
export async function loadWordData(projectPath: string): Promise<void> {
    try {
        const url = `${SVELTE_URL}/api/v1/fileManager/getJSON`;
        const response = await fetch(url, {
            method: "POST",
            headers: { contentType: "application/json" },
            body: JSON.stringify({ projectPath })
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

/**
 * Fetch audio error data.
 * @param filePath - The path to the audio file.
 * @returns A promise resolving to the audio error data.
 */
export async function loadAudioErrors(
    filePath: string
): Promise<{ startTime: number; endTime: number; value: number }[]> {
    try {
        // Überprüfen, ob der Dateipfad korrekt ist
        console.log("Received filePath:", filePath);

        // Stellen Sie sicher, dass die Datei eine .mp3-Datei ist
        if (!filePath.endsWith(".mp3")) {
            throw new Error("The file path must point to an .mp3 file.");
        }

        // URL für die API-Abfrage
        const url = `/api/load-audio-errors?file=${encodeURIComponent(filePath)}`;
        console.log("Fetching audio errors from URL:", url);

        // Senden der Anfrage an den Server
        const response = await fetch(url);

        // Überprüfen, ob die Antwort erfolgreich war
        if (!response.ok) {
            console.error("Error fetching audio errors:", response.status, response.statusText);
            return [];
        }

        // Die Fehlerdaten aus der Antwort extrahieren
        const data = await response.json();
        console.log("Loaded audio error data:", data);

        return data as { startTime: number; endTime: number; value: number }[];
    } catch (error) {
        console.error("Error loading audio error data:", error);
        return [];
    }
}
