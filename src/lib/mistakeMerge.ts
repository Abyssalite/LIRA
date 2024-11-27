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
function compStatus(item1: DataItem, item2: DataItem): boolean {

    return JSON.stringify(item1.status) === JSON.stringify(item2.status);
}
function compStart(item1: DataItem, item2: DataItem): boolean {
    console.log(item1.end + " " + item2.start );
    return JSON.stringify(item1.end) === JSON.stringify(item2.start);
}
export function mistakeMerge(jsonPath: string): void {
    const data: DataItem[] = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    let n = 0;
    for (let i = 0; i < data.length; i++) {
        for (let j = i + 1; j < data.length; j++) {
            if (compStatus(data[i], data[j]) && compStart(data[i], data[j])) {
                console.log("Merging items");
                n+=1;
            }
        }
    }
    console.log("Merge complete, merged " + n + " items");
}
