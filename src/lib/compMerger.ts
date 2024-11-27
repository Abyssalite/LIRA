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

export function merge(jsonPath: string): void {
    const data: DataItem[] = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

    function compareItems(item1: DataItem, item2: DataItem): boolean {
        // Implement comparison logic as needed
        return JSON.stringify(item1) === JSON.stringify(item2);
    }

    for (let i = 0; i < data.length; i++) {
        const item = data[i];
        if (i < data.length - 1) {
            const nextItem = data[i + 1];
            const comparisonResult = compareItems(item, nextItem);
            console.log(`Items at index ${i} and ${i + 1} are equal: ${comparisonResult}`);
        }
    }
}


