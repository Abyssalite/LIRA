import fs from "fs";
import type { Comments } from "./stores/errorHoverStore";

let commentsDict: Record<string, Comments> = {};

// Load the JSON file into the dictionary
export function loadData(filePath: string) {
    const rawData = fs.readFileSync(filePath, "utf-8");
    const data: Comments[] = JSON.parse(rawData);

    commentsDict = data.reduce((acc: Record<string, Comments>, item: Comments) => {
        acc[item.ID] = item;
        return acc;
    }, {});
}

// Save the dictionary back to the JSON file
export function saveData(path: string) {
    const filePath = "uploads/" + path + "/errorComment.json";
    const dataArray = Object.values(commentsDict);
    fs.writeFileSync(filePath, JSON.stringify(dataArray, null, 2), "utf-8");
}

// Initialize comments.json if it doesn't exist
export function initializeData(path: string) {
    const filePath = "uploads/" + path + "/errorComment.json";

    if (!fs.existsSync(filePath)) {
        console.log("errorComment.json does not exist. Creating it...");
        saveData(path);
    } else {
        console.log("errorComment.json already exists. Loading data...");
        loadData(filePath);
    }
}

// Access and modify the shared dictionary
export function getCommentByID(id: string) {
    console.log(commentsDict[id].Comment);

    return commentsDict[id].Comment;
}

export function addCommentByID(id: string, comment: string, path: string) {
    if (commentsDict[id]) {
        commentsDict[id] = {
            ...commentsDict[id],
            Comment: comment
        };
    } else {
        commentsDict[id] = {
            ID: id,
            Comment: comment
        };
    }
    saveData(path);
}

export function removeCommentByID(id: string, path: string) {
    if (commentsDict[id]) {
        delete commentsDict[id];
        saveData(path);
    } else {
        throw new Error("Failed to remove comment ID" + id);
    }
}
