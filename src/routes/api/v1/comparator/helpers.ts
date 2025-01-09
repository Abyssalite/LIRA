import stringSimilarity from "string-similarity";
import type { WordJson } from "../../../types";

export interface CompareResult {
    ID?: string;
    word?: string;
    status?: string;
    similarity?: number;
    comparedTo?: string;
    similarityA?: number;
    comparedToA?: string;
    similarityB?: number;
    comparedToB?: string;
    key?: string;
    value?: CompareResult;
    end?: number;
    start?: number;
    vosk_confidence?: number;
}

export interface MatchingSegment {
    indexA: number;
    indexB: number;
}

export const SIMILARITY_TRESHOLD = 0.6;

/**
 * Convert a text to an array of words
 *
 * @remarks Removes all non-alphabetic characters except spaces and split
 * the text into words. The words are then converted to lowercase and
 * removed if empty.
 *
 * @param text The text to convert
 * @returns The array of words
 */
export function splitText(text: string): string[] {
    return text.split(" ");
}

export function splitJson(json: WordJson[]): string[] {
    return json.map((item) => item.word);
}

/**
 * Clean up the result list by removing unnecessary fields
 *
 * @param result The result list to clean up
 * @param disableForDebug If true, the cleanup is disabled and the
 *  result is returned as is
 * @returns The cleaned up result list
 */
export function cleanUpResult(
    result: Record<string, CompareResult>,
    disableForDebug = false
): CompareResult[] {
    if (disableForDebug) {
        return Object.entries(result).map(([key, value]) => {
            return { key, value };
        });
    }

    return Object.values(result).map((r) => {
        // Remove fields similarityA, compareToA, similarityB, compareToB
        // as they are only for debugging
        delete r.similarityA;
        delete r.similarityB;
        delete r.comparedToA;
        delete r.comparedToB;

        // Remove fields similarity, comparedTo if similarity is 1
        // as they are not needed
        if (r.similarity === 1) {
            delete r.similarity;
            delete r.comparedTo;
        }
        if (r.vosk_confidence === 1) {
            delete r.vosk_confidence;
        }
        return r;
    });
}

/**
 * Find the next matching segment in the array
 *
 * @param array The array to search in
 * @param segment The segment to search for
 * @returns The indexes of the next matching segment
 */
export function findNextMatchingSegment(
    stopwords: string[],
    array: string[],
    segment: string[],
    startIndexA: number,
    startIndexB: number,
    searchFull = false
): MatchingSegment {
    let indexA = -1;
    let indexB = -1;

    for (let j = startIndexB; j < segment.length; j++) {
        if (stopwords.includes(segment[j]) || segment[j].length < 3) continue;
        startIndexB = j;
        break;
    }

    // Loop through the array and segment to find the next matching segment
    for (let i = startIndexA; i < array.length; i++) {
        if (stopwords.includes(array[i]) || array[i].length < 3) continue;
        for (let j = startIndexB; j < segment.length; j++) {
            if (stopwords.includes(segment[j]) || segment[j].length < 3) continue;
            // Compare the similarity of the current word in the
            // array to the current word in the segment
            const similarity: number = stringSimilarity.compareTwoStrings(array[i], segment[j]);
            if (similarity >= SIMILARITY_TRESHOLD) {
                // If the similarity is above the treshold, we found a
                // matching segment
                indexA = i;
                indexB = j;
                break;
            }
            if (!searchFull) break;
        }

        if (indexA !== -1 && indexB !== -1) {
            break;
        }
    }

    if (
        (indexA === -1 || indexB === -1) &&
        !searchFull &&
        startIndexA < array.length - 1 &&
        startIndexB < segment.length - 1
    ) {
        return findNextMatchingSegment(
            stopwords,
            array,
            segment,
            startIndexA + 1,
            startIndexB + 1,
            true
        );
    }

    return { indexA, indexB };
}
