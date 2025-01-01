import { writable, get } from "svelte/store";
import { SVELTE_URL } from "$lib/environment";

// Define the WordData interface centrally
export interface WordData {
    ID: string;
    word: string;
    status: string;
    similarity?: number;
    comparedTo?: string;
    start: number;
    end: number;
}

export interface AudioRange {
    ID: string;
    start: number; // milliseconds
    end: number; // milliseconds
    status: string;
    value?: number;
}

export interface WordColor {
    audioWrong: string;
    audioExtra: string;
    audioMissing: string;
    audioSilence: string;
    audioErrors: string;
}

// Shared store for filtered words
export const fWord = writable<Map<string, WordData>>(new Map());
export const currentWord = writable<string>("");
export const isReady = writable(false);

export const wordColors = writable<WordColor>({
    audioWrong: "#CB070088",
    audioExtra: "#0094c688",
    audioMissing: "#E312AB88",
    audioSilence: "#56385D88",
    audioErrors: "#CB070088"
});

// Audio errors data
export const audioErrorsData = writable<AudioRange[]>([]);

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

    wordColors.set(colors);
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
            wordColors.update((current) => {
                return {
                    ...current,
                    audioWrong: transparentColor
                };
            });
            saveColor("audioWrong", transparentColor);
            break;
        case "audioExtra":
            wordColors.update((current) => {
                return {
                    ...current,
                    audioExtra: transparentColor
                };
            });
            saveColor("audioExtra", transparentColor);
            break;
        case "audioMissing":
            wordColors.update((current) => {
                return {
                    ...current,
                    audioMissing: transparentColor
                };
            });
            saveColor("audioMissing", transparentColor);
            break;
        case "audioSilence":
            wordColors.update((current) => {
                return {
                    ...current,
                    audioSilence: transparentColor
                };
            });
            saveColor("audioSilence", transparentColor);
            break;
        case "audioErrors":
            wordColors.update((current) => {
                return {
                    ...current,
                    audioErrors: transparentColor
                };
            });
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
    const colors = get(wordColors);
    const colorMap: Record<string, string> = {
        "wrong in audio": colors.audioWrong,
        "extra in audio": colors.audioExtra,
        "missing in audio": colors.audioMissing,
        silence: "rgba(86, 56, 93, 0.5)", // Statisch
        audioErrors: colors.audioErrors,
        ok: "#000000" // Statisch
    };

    const baseColor = colorMap[status] ?? "#f9fafb"; // Fallback-Farbe

    // Transparenz nur für heatmap und wave hinzufügen
    if (context !== "textview" && baseColor.length === 7) {
        // AudioErrors erhalten die gleiche Farbe für heatmap und wave
        if (status === "audioErrors") {
            return applyTransparency(colors.audioErrors, "88");
        }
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
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ projectPath })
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
        fWord.set(new Map(filtered.map((obj) => [obj.ID, obj])));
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
export async function loadAudioErrors(filePath: string, fileName: string): Promise<void> {
    try {
        //console.log("Lade Fehlerdaten für Datei:", filePath);
        const fileParts = filePath.split("/");
        //console.log("Dateipfad-Teile:", fileParts);

        if (fileParts.length < 2) {
            throw new Error("Fehler: Dateipfad ist nicht korrekt");
        }

        const fileDir = fileParts.slice(0, -1).join("/");
        const file = fileParts[fileParts.length - 1] || fileName; // Verwende fileName als Fallback
        //console.log("Verzeichnis:", fileDir);
        //console.log("Datei:", file);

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
        //console.log("Antwort von API:", response);

        if (!response.ok) {
            throw new Error(
                `Error loading audio error data: ${response.status} ${response.statusText}`
            );
        }

        const contentType = response.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
            throw new Error(`Fehler: Unerwartetes Antwortformat: ${contentType}`);
        }

        const data = await response.json();
        console.log("Antwort-Text:", data);

        audioErrorsData.set(data);
    } catch (error) {
        const errorString = error as string;
        throw new Error(`Fehler beim Laden der Fehlerdaten:: ${errorString}`);
    }
}
