import { get } from "svelte/store";
import {
    filteredWords,
    audioWrong,
    audioExtra,
    audioMissing,
    updateColor,
    getColor,
    loadWordData
} from "$lib/dataStore";
//import type { Writable } from "svelte/store";
import { expect, vi, test, beforeEach } from "vitest";

// Mock für localStorage
beforeEach(() => {
    // Mocked localStorage als Record
    const mockStorage: Record<string, string> = {};

    global.localStorage = {
        clear: () => {
            for (const key in mockStorage) {
                delete mockStorage[key];
            }
        },
        getItem: (key: string) => {
            return mockStorage[key] || null;
        },
        setItem: (key: string, value: string) => {
            mockStorage[key] = value;
        },
        removeItem: (key: string) => {
            delete mockStorage[key];
        },
        key: (index: number) => {
            const keys = Object.keys(mockStorage);
            return keys[index] || null;
        },
        length: Object.keys(mockStorage).length
    };

    // Löscht Mocks vor jedem Test
    vi.clearAllMocks();
});

// Test für updateColor
test("updateColor", () => {
    const color = "#FF5733";
    updateColor("audioWrong", color); // Entferne `await`, wenn updateColor kein Promise zurückgibt
    expect(get(audioWrong)).toBe(color);
    expect(localStorage.getItem("audioWrong")).toBe(color);

    const extraColor = "#0094c6";
    updateColor("audioExtra", extraColor); // Entferne `await`
    expect(get(audioExtra)).toBe(extraColor);
    expect(localStorage.getItem("audioExtra")).toBe(extraColor);

    const missingColor = "#E312AB";
    updateColor("audioMissing", missingColor); // Entferne `await`
    expect(get(audioMissing)).toBe(missingColor);
    expect(localStorage.getItem("audioMissing")).toBe(missingColor);
});

// Test für getColor
test("getColor should return correct color based on status and context", () => {
    // Setzt Farben für den Test
    const wrongColor = "#CB0700";
    audioWrong.set(wrongColor);

    const extraColor = "#0094c6";
    audioExtra.set(extraColor);

    const missingColor = "#E312AB";
    audioMissing.set(missingColor);

    // Test für Textview-Kontext
    expect(getColor("wrong in audio", "textview")).toBe(wrongColor);
    expect(getColor("extra in audio", "textview")).toBe(extraColor);
    expect(getColor("missing in audio", "textview")).toBe(missingColor);
    expect(getColor("silence", "textview")).toBe("rgba(86, 56, 93, 0.5)");

    // Test für Heatmap-Kontext
    expect(getColor("wrong in audio", "heatmap")).toBe(wrongColor);
    expect(getColor("extra in audio", "heatmap")).toBe(extraColor);
    expect(getColor("missing in audio", "heatmap")).toBe(missingColor);
    expect(getColor("silence", "heatmap")).toBe("rgba(86, 56, 93, 0.5)");
    expect(getColor("ok", "heatmap")).toBe("rgba(0, 0, 0, 0)");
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
    console.log(filtered.get("undefined"));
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
