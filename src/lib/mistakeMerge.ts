import * as fs from "fs";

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
const timeTolerance = 0.2;
function compStatus(item1: DataItem, item2: DataItem): boolean {
    return JSON.stringify(item1.status) === JSON.stringify(item2.status);
}
function compStart(item1: DataItem, item2: DataItem): boolean {
    return Math.abs(item1.end - item2.start) <= timeTolerance;
}
function mergeItems(item1: DataItem, item2: DataItem): DataItem {
    return {
        word: item1.word + " " + item2.word,
        status: item1.status,
        start: item1.start,
        end: item2.end,
        similarity: ((item1.similarity ?? 0) + (item2.similarity ?? 0)) / 2,
        comparedTo: item1.comparedTo + " " + item2.comparedTo
    };
}
export function mistakeMerge(jsonPath: string): void {
    const data: DataItem[] = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    let n = 0;
    for (let i = 0; i < data.length - 1; i++) {
        if (compStatus(data[i], data[i + 1]) && compStart(data[i], data[i + 1])) {
            data[i] = mergeItems(data[i], data[i + 1]);
            data.splice(i + 1, 1);
            n += 1;
        }
    }
    fs.writeFileSync("merged_" + jsonPath, JSON.stringify(data));
    console.log(`Merge complete, merged ${n} items`);
}
