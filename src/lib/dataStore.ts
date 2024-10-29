// dataStore.ts
import { writable } from "svelte/store";
import { SVELTE_URL } from "$lib/environment";

/**
 * Interface representing the structure of word data.
 */
export interface WordData {
    word: string;
    status: string;
    similarity?: number;
    comparedTo?: string;
    start?: number;
    end?: number;
    voskConfidence?: number; // Confidence value from where?
}

export let filteredWords: WordData[] = [];

// Store for the fetched word data
export const wordDataStore = writable<WordData[]>([]);

/**
 * Loads word data from a given project and session, and stores it in the wordDataStore.
 * @param projectName - The name of the project.
 * @param sessionName - The name of the session.
 * @returns A promise that resolves when the data is fetched and stored.
 */
export async function loadWordData(projectName: string, sessionName: string): Promise<void> {
    try {
        const url = `${SVELTE_URL}/api/v1/fileManager/getJSON`;

        // Fetch data from the provided endpoint
        const response: Response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ aufnahmeTag: sessionName, projektName: projectName })
        });

        if (!response.ok) {
            throw new Error("Failed to load the JSON data");
        }

        // Parse the JSON response and cast it to an array of WordData
        const data: WordData[] = (await response.json()) as WordData[];
        
        filteredWords = data.filter(
            (item: WordData) =>
                item.status === "ok" ||
                item.status === "wrong in audio" ||
                item.status === "extra in audio"
        );

        // Store the data in the writable store
        wordDataStore.set(data);
    } catch (error) {
        // Handle errors with specific messaging
        if (error instanceof Error) {
            throw new Error(`Error loading data: ${error.message}`);
        } else {
            throw new Error("Error loading data: Unknown error");
        }
    }
}
