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
    showError?: boolean;
    wordAtA?: string;
    wordAtB?: string;
    word_start?: number[];
    word_end?: number[];  
}

export interface MatchingSegment {
    indexA: number;
    indexB: number;
    matchLength: number;
}

export function splitText(text: string): string[] {
    return text.split(" ");
}

export function splitJson(json: WordJson[]): string[] {
    return json.map((item) => item.word);
}

export const SIMILARITY_TRESHOLD = 0.65;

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
        delete r.wordAtA;
        delete r.wordAtB;
        delete r.showError;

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
    array: string[],
    segment: string[],
    startIndexA: number,
    startIndexB: number,
    searchRange = 50
): MatchingSegment {
    let indexA = -1;
    let indexB = -1;

    let matchLength = 0;

    // Loop through the array and segment to find the next matching segment
    for (let i = startIndexA; i < array.length; i++) {
        if (i - startIndexA > searchRange) break;
        for (let j = startIndexB; j < segment.length; j++) {
            if (j - startIndexB > searchRange) break;
            // Compare the similarity of the current word in the
            // array to the current word in the segment
            const similarity: number = stringSimilarity.compareTwoStrings(array[i], segment[j]);
            if (similarity >= SIMILARITY_TRESHOLD) {
                // If the similarity is above the treshold, we found a
                // matching segment
                //indexA = i;
                //indexB = j;

                // If we found a matching segment, we look for the length of the match
                let length = 0; // Ensure length is reset for each iteration
                let k = i + 1,
                    l = j + 1;
                while (
                    array[k] &&
                    segment[l] &&
                    stringSimilarity.compareTwoStrings(array[k], segment[l]) >= SIMILARITY_TRESHOLD
                ) {
                    length++;
                    k++;
                    l++;
                }

                if (length > matchLength || (i < indexA && length >= 2)) {
                    matchLength = length;
                    indexA = i;
                    indexB = j;
                }
                continue;
            }
        }
        if (matchLength >= 2) break;
    }

    if (
        (indexA === -1 || indexB === -1 || matchLength < 2) &&
        startIndexA < array.length - 1 &&
        startIndexB < segment.length - 1 &&
        searchRange < 5000
    ) {
        const a = startIndexA;
        const b = startIndexB;
        return findNextMatchingSegment(array, segment, a, b, searchRange + 50);
    }

    return { indexA, indexB, matchLength };
}
