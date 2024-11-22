import fs from "fs";

export function init(FILE_PATH: string) {
    try {
        fs.accessSync(FILE_PATH);
    } catch {
        console.log("File not existed, Creating file.");
        fs.writeFileSync(FILE_PATH, JSON.stringify([])); // Initialize with an empty array
    }
}
