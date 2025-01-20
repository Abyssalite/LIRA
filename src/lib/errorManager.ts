import fs from "fs";
import type { Comments } from "./stores/errorHoverStore";
import path from "path";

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
export function saveData(file: string) {
    const filePath = path.join(process.cwd(), "uploads", file, "errorComment.json");

    const dataArray = Object.values(commentsDict);
    fs.writeFileSync(filePath, JSON.stringify(dataArray, null, 2), "utf-8");
}

// Initialize comments.json if it doesn't exist
export function initializeData(file: string) {
    const filePath = path.join(process.cwd(), "uploads", file, "errorComment.json");

    if (!fs.existsSync(filePath)) {
        console.log("errorComment.json does not exist. Creating it...");
        saveData(file);
    } else {
        console.log("errorComment.json already exists. Loading data...");
        loadData(filePath);
    }
}

export function addCommentByID(file: string, id: string, comment: string) {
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
    saveData(file);
}

// Access and modify the shared dictionary
export function getCommentByID(id: string): string {
    if (commentsDict[id]) return commentsDict[id].Comment;
    else return "";
}

export function removeCommentByID(file: string, id: string) {
    if (commentsDict[id]) {
        delete commentsDict[id];
        saveData(file);
    } else {
        console.log(id + " not yet commented");
    }
}

export function removeWordByID(file: string, ID: string, location: string) {
    try {
        const filePath = path.join(process.cwd(), "uploads", file, location);

        // Read and parse the JSON file
        let data = fs.readFileSync(filePath, "utf-8");
        let modified = false;

        data = JSON.parse(data).map((obj: { ID: string }) => {
            if (obj.ID === ID) {
                modified = true;
                return { ...obj, status: "ok" };
            }
            return obj;
        });

        if (!modified) {
            throw new Error(`ID ${ID} does not exist`);
        }

        // Write the updated data back to the file
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    } catch (error) {
        const errorString = error as string;
        throw new Error("Error deleting word" + errorString);
    }
}
