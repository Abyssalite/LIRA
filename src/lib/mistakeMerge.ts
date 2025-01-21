type DataItem = {
    ID: number;
    word: string;
    status: string;
    word_start: number | number[];
    word_end: number | number[];
    similarity?: number;
    comparedTo?: string;
    vosk_confidence?: number;
};

// internal function for comparing two items status
function compStatus(item1: DataItem, item2: DataItem): boolean {
    return JSON.stringify(item1.status) === JSON.stringify(item2.status);
}

// internal function for comparing two items start and end time within a tolerance
function compStart(item1: DataItem, item2: DataItem, timeTolerance: number): boolean {
    const item1End = Array.isArray(item1.word_end)
        ? item1.word_end[item1.word_end.length - 1]
        : item1.word_end;
    const item2Start = Array.isArray(item2.word_start) ? item2.word_start[0] : item2.word_start;
    return (
        item1End !== undefined &&
        item2Start !== undefined &&
        Math.abs(item1End - item2Start) <= timeTolerance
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
        ID: item2.ID, // always the last item's id
        word: item1.word + " " + item2.word,
        status: item1.status,
        word_start: [
            ...(Array.isArray(item1.word_start) ? item1.word_start : [item1.word_start]),
            ...(Array.isArray(item2.word_start) ? item2.word_start : [item2.word_start])
        ].flat(),
        word_end: [
            ...(Array.isArray(item1.word_end) ? item1.word_end : [item1.word_end]),
            ...(Array.isArray(item2.word_end) ? item2.word_end : [item2.word_end])
        ].flat()
    };
    if (item1.similarity !== undefined && item2.similarity !== undefined) {
        mergedItem.similarity = (item1.similarity + item2.similarity) / 2;
    }
    if (item1.comparedTo !== undefined && item2.comparedTo !== undefined) {
        mergedItem.comparedTo = item1.comparedTo + " " + item2.comparedTo;
    }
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
 * and are close to each other in time.
 * The time threshold is given by the timeTolerance parameter
 */
export function mistakeMerge(data: DataItem[], timeTolerance: number): DataItem[] {
    for (let i = 0; i < data.length - 1; i++) {
        if (compStatus(data[i], data[i + 1]) && compStart(data[i], data[i + 1], timeTolerance)) {
            data[i] = mergeItems(data[i], data[i + 1]);
            data.splice(i + 1, 1);
            // reset iter to check for more merges
            i = i - 1;
        }
    }
    return data;
}
