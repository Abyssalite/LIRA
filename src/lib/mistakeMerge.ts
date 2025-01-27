import type { CompareResult as DataItem } from "../routes/api/v1/comparator/helpers";

// internal function for comparing two items status
function compStatus(item1: DataItem, item2: DataItem): boolean {
    return JSON.stringify(item1.status) === JSON.stringify(item2.status);
}
//internal function for comparing two items start and end time within a tolerance
function compStart(item1: DataItem, item2: DataItem, timeTolerance: number): boolean {
    return (
        item1.end !== undefined &&
        item2.start !== undefined &&
        Math.abs(item1.end - item2.start) <= timeTolerance
    );
}
/**
 * internal function for merging 2 items,
 * merges the word, status, start and end time by creating a new item
 * if both items have a similarity, the new item will have the average of the two
 * the comparedTo field will be the concatenation of the two comparedTo fields
 */
function mergeItems(item1: DataItem, item2: DataItem): DataItem {
    const mergedItem: DataItem = {
        ID: item2.ID, // always the last item's ID
        word: item1.word + " " + item2.word,
        status: item1.status,
        start: item1.start,
        end: item2.end,
        word_start: [],
        word_end: []
    };

    // Merge word_start
    mergedItem.word_start = [
        ...(Array.isArray(item1.word_start) ? item1.word_start : [item1.start]),
        ...(Array.isArray(item2.word_start) ? item2.word_start : [item2.start])
    ].filter((time): time is number => time !== undefined);

    // Merge word_end
    mergedItem.word_end = [
        ...(Array.isArray(item1.word_end) ? item1.word_end : [item1.end]),
        ...(Array.isArray(item2.word_end) ? item2.word_end : [item2.end])
    ].filter((time): time is number => time !== undefined);

    // Handle similarity
    if (item1.similarity !== undefined && item2.similarity !== undefined) {
        mergedItem.similarity = (item1.similarity + item2.similarity) / 2;
    }

    // Handle comparedTo
    if (item1.comparedTo !== undefined && item2.comparedTo !== undefined) {
        mergedItem.comparedTo = item1.comparedTo + " " + item2.comparedTo;
    }

    // Handle vosk_confidence
    if (item1.vosk_confidence !== undefined && item2.vosk_confidence !== undefined) {
        mergedItem.vosk_confidence = (item1.vosk_confidence + item2.vosk_confidence) / 2;
    }

    return mergedItem;
}

/**
 *
 * @param data array of items to be merged
 * @param timeTolerance maximum time distance between two items to be merged
 *
 * This function merges items in an array that have the same status
 *  and are close to each other in time.
 * THe time treshold is given by the timeTolerance parameter
 */
export function mistakeMerge(data: DataItem[], timeTolerance: number): DataItem[] {
    for (let i = 0; i < data.length - 1; i++) {
        if (compStatus(data[i], data[i + 1]) && compStart(data[i], data[i + 1], timeTolerance)) {
            data[i] = mergeItems(data[i], data[i + 1]);
            data.splice(i + 1, 1);
            //reset iter to check for more merges
            i = i - 1;
        }
    }
    return data;
}
