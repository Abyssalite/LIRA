import { get } from "svelte/store";
import {
    fWord as filteredWords,
    wordColors,
    updateColor,
    getColor,
    loadWordData
} from "$lib/stores/dataStore";
import { expect, vi, test, beforeEach } from "vitest";
import { remove } from "lodash";
import { au } from "vitest/dist/chunks/reporters.D7Jzd9GS.js";

const mockStorage: Record<string, string> = {};
// Mock für localStorage
beforeEach(() => {

    global.localStorage = {
        clear: () => { 
            Object.keys(mockStorage).forEach((key) => delete mockStorage[key]); },
        getItem: (key) => mockStorage[key] || null,
        setItem: (key, value) => { 
            mockStorage[key] = value; 
        },
        removeItem: (key) => {
            delete mockStorage[key];
        },
        key: (index) => Object.keys(mockStorage)[index] || null,
        get length(){ 
            return Object.keys(mockStorage).length;

        },
    };
        vi.clearAllMocks();
});

// Test für updateColor
test("updateColor", () => {
    const newColor = "#FF5733";
    updateColor("audioWrong", newColor); // Entferne `await`, wenn updateColor kein Promise zurückgibt
    
    const colors = get(wordColors);
    expect(colors.audioWrong).toBe(newColor + "88");
    expect(localStorage.getItem("audioWrong")).toBe(newColor + "88");
    
});

// Test für getColor
test("getColor should return correct color based on status and context", () => {
    // Setzt Farben für den Test
    const colors = {
        audioWrong: "#FF5733",
        audioExtra: "#33FF57",
        audioMissing: "#5733FF",
        audioErrors: "#FF5733",
    };
    wordColors.set(colors);

    // Test für Textview-Kontext
    expect(getColor("wrong in audio", "textview")).toBe(colors.audioWrong);
    expect(getColor("extra in audio", "textview")).toBe(colors.audioExtra);
    expect(getColor("missing in audio", "textview")).toBe(colors.audioMissing);
    expect(getColor("silence", "textview")).toBe("rgba(86, 56, 93, 0.5)");

    // Test für Heatmap-Kontext
    expect(getColor("wrong in audio", "heatmap")).toBe(colors.audioWrong + "88");
    expect(getColor("extra in audio", "heatmap")).toBe(colors.audioExtra + "88");
    expect(getColor("missing in audio", "heatmap")).toBe(colors.audioMissing + "88");
    expect(getColor("silence", "heatmap")).toBe("rgba(86, 56, 93, 0.5)");
    expect(getColor("ok", "heatmap")).toBe('#000000');
});

// Test für loadWordData
test("loadWordData should load and filter word data", async () => {
    // Mock-Daten für den Test
    const mockData = [
        { id: "1", word: "test1", status: "ok" },
        { id: "2", word: "test2", status: "wrong in audio" },
        { id: "3", word: "test3", status: "extra in audio" },
        { id: "4", word: "test4", status: "missing in audio" },
        { id: "5", word: "test5", status: "other" }
    ];

    // Mock für fetch
    global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => mockData
    });

    const projectPath = "./lib/datastore.ts";
    await loadWordData(projectPath);
    const filtered = get(filteredWords);
    //console.log(filtered.get("undefined"));
    expect(filtered).toBe(4);

    expect(filtered.has("1")).toBe(true);
    expect(filtered.has("2")).toBe(true);
    expect(filtered.has("3")).toBe(true);
    expect(filtered.has("4")).toBe(true);
    expect(filtered.has("5")).toBe(false);
});

// Test für loadWordData mit Fehlerhandling
test("loadWordData should handle errors", async () => {
    // Mock für fetch, das einen Fehler simuliert
    global.fetch = vi.fn().mockResolvedValue({
        ok: false
    });

    const projectPath = "./src/data/words.json";
    await expect(loadWordData(projectPath)).rejects.toThrow(
        "Error loading JSON data: Network response was not ok"
    );
});
