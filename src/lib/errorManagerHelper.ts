import fs from "fs";

/**
 * Initializes by check if JSON file exist and create if not.
 * @param projectPath - The path where the file should be save.
 */
export function init(projectPath: string) {
    try {
        fs.accessSync(projectPath);
    } catch {
        console.log("File not existed, Creating file.");
        fs.writeFileSync(projectPath, JSON.stringify([])); // Initialize with an empty array
    }
}

/**
 * Add a new comment to an error and save in JSON file.
 * @param projectPath - The path where the file should be save.
 * @param ID - The ID of the word to save comment in.
 * @param comment - The comment to be save.
 */
export function addComment(projectPath: string, ID: number, comment: string) {
    const data = JSON.parse(fs.readFileSync(projectPath, "utf-8"));
    data.push({ ID: ID, Comment: comment });
    fs.writeFileSync(projectPath, JSON.stringify(data, null, 2));
}
