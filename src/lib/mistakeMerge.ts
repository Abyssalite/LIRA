import * as fs from "fs";
import * as path from "path";

//change this to import from somewhere at some point
interface DataItem {
    word: string;
    status: string;
    similarity?: number;
    comparedTo?: string;
    start: number;
    end: number;
    vosk_confidence?: number;
}

function compStatus(item1: DataItem, item2: DataItem): boolean {
    return JSON.stringify(item1.status) === JSON.stringify(item2.status);
}
function compStart(item1: DataItem, item2: DataItem, timeTolerance: number): boolean {
    return Math.abs(item1.end - item2.start) <= timeTolerance;
}
function mergeItems(item1: DataItem, item2: DataItem): DataItem {
    const mergedItem: DataItem = {
        word: item1.word + " " + item2.word,
        status: item1.status,
        start: item1.start,
        end: item2.end
    };
    if (item1.similarity !== undefined && item2.similarity !== undefined) {
        mergedItem.similarity = (item1.similarity + item2.similarity) / 2;
    }
    if (item1.comparedTo !== undefined && item2.comparedTo !== undefined) {
        mergedItem.comparedTo = item1.comparedTo + " " + item2.comparedTo;
    }
    return mergedItem;
}
/**
 *
 * @param jsonPath Path to the Comparator.json file
 * @param timeTolerance maximum time distance between two items to be merged
 * @param inPlace if true, the merged items will be saved in the same file, 
 *                otherwise a new file will be created
 *
 * This function merges items in a json file that have the same status
 *  and are close to each other in time. The new file can be saved either in place or in a new file.
 * THe time treshold is given by the timeTolerance parameter.
 */
export function mistakeMerge(jsonPath: string, timeTolerance: number, inPlace = false): void {
    const data: DataItem[] = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as DataItem[];
    for (let i = 0; i < data.length - 1; i++) {
        if (compStatus(data[i], data[i + 1]) && compStart(data[i], data[i + 1], timeTolerance)) {
            data[i] = mergeItems(data[i], data[i + 1]);
            data.splice(i + 1, 1);
            i = i - 1;
        }
    }
    if (!inPlace) {
        const mergedPath = path.join(path.dirname(jsonPath), "merged_" + path.basename(jsonPath));
        fs.writeFileSync(mergedPath, JSON.stringify(data));
    } else {
        fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
    }
}
