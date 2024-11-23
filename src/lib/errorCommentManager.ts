import fs from "fs";

export function init(projectPath: string) {
    try {
        fs.accessSync(projectPath);
    } catch {
        console.log("File not existed, Creating file.");
        fs.writeFileSync(projectPath, JSON.stringify([])); // Initialize with an empty array
    }
}

export function addComment(projectPath: string, ID: number, comment: string) {
    const data = JSON.parse(fs.readFileSync(projectPath, "utf-8"));
    data.push({ ID: ID, Comment: comment });
    fs.writeFileSync(projectPath, JSON.stringify(data, null, 2));
}
