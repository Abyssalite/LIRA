import { describe, it, expect } from "vitest";
import { findNextMatchingSegment } from "./../src/routes/api/v1/comparator/helpers";

describe("findNextMatchingSegment", () => {
    const stopwords = ["and", "the", "to"];

    it("should find the next matching segment without stopwords", () => {
        const array = ["hello", "world", "this", "is", "a", "test"];
        const segment = ["world", "this", "test"];
        const { indexA, indexB } = findNextMatchingSegment(stopwords, array, segment, 0, 0, false);
        expect(indexA).toBe(1);
        expect(indexB).toBe(0);
    });

    it("should skip stopwords and find the next matching segment", () => {
        const array = ["hello", "the", "world", "this", "is", "a", "test"];
        const segment = ["the", "world", "this", "test"];
        const { indexA, indexB } = findNextMatchingSegment(stopwords, array, segment, 0, 0, false);
        expect(indexA).toBe(2);
        expect(indexB).toBe(1);
    });

    it("should return -1 for both indexes if no match is found", () => {
        const array = ["hello", "world"];
        const segment = ["no", "match"];
        const { indexA, indexB } = findNextMatchingSegment(stopwords, array, segment, 0, 0, false);
        expect(indexA).toBe(-1);
        expect(indexB).toBe(-1);
    });

    it("should search the entire array and segment when searchFull is true", () => {
        const array = ["hello", "world", "this", "is", "a", "test"];
        const segment = ["test"];
        const { indexA, indexB } = findNextMatchingSegment(stopwords, array, segment, 0, 0, true);
        expect(indexA).toBe(5);
        expect(indexB).toBe(0);
    });

    it("should stop after finding the first match when searchFull is false", () => {
        const array = ["hello", "world", "this", "is", "a", "test", "world"];
        const segment = ["world"];
        const { indexA, indexB } = findNextMatchingSegment(stopwords, array, segment, 0, 0, false);
        expect(indexA).toBe(1);
        expect(indexB).toBe(0);
    });
});
