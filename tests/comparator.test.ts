import { describe, it, expect } from "vitest";
import { findNextMatchingSegment } from "./../src/routes/api/v1/comparator/helpers";

describe("findNextMatchingSegment", () => {

    it("should find the next matching segment without stopwords", () => {
        const array = ["hello", "world", "this", "is", "a", "test"];
        const segment = ["world", "this", "test"];
        const { indexA, indexB } = findNextMatchingSegment(array, segment, 0, 0, 50);
        expect(indexA).toBe(1);
        expect(indexB).toBe(0);
    });

    it("should find the next matching segment further in the text", () => {
        const array = ["hello", "world", "this", "is", "a", "test", "foo", "bar", "test"];
        const segment = ["test", "foo"];
        const { indexA, indexB } = findNextMatchingSegment(array, segment, 0, 0, 50);
        expect(indexA).toBe(5);
        expect(indexB).toBe(0);
    });

    it("should return -1 for both indexes if no match is found", () => {
        const array = ["hello", "world"];
        const segment = ["no", "match"];
        const { indexA, indexB } = findNextMatchingSegment(array, segment, 0, 0, 50);
        expect(indexA).toBe(-1);
        expect(indexB).toBe(-1);
    });

    it("should search the entire array and segment when searchRange is increased", () => {
        const array = ["hello", "world", "this", "is", "a", "test"];
        const segment = ["is", "a"];
        const { indexA, indexB } = findNextMatchingSegment(array, segment, 0, 0, 5000);
        expect(indexA).toBe(3);
        expect(indexB).toBe(0);
    });

    it("should stop after finding the first long enough match", () => {
        const array = ["hello", "world", "this", "is", "a", "test", "world"];
        const segment = ["world", "this"];
        const { indexA, indexB } = findNextMatchingSegment(array, segment, 0, 0, 50);
        expect(indexA).toBe(1);
        expect(indexB).toBe(0);
    });

    it("should ignore short false-positive matches", () => {
        const array = ["hello", "foo", "bar", "world"];
        const segment = ["bar", "world"];
        const { indexA, indexB } = findNextMatchingSegment(array, segment, 0, 0, 50);
        expect(indexA).toBe(2); // "bar" wird korrekt erkannt
        expect(indexB).toBe(0);
    });

    it("should return -1 for segment length 1", () => {
        const array = ["hello", "world", "this", "is", "a", "test", "foo", "bar", "test"];
        const segment = ["test"];
        const { indexA, indexB } = findNextMatchingSegment(array, segment, 0, 0, 50);
        expect(indexA).toBe(-1);
        expect(indexB).toBe(-1);
    });
});
