import fs from "fs";
import type { Comments } from "./stores/errorHoverStore";
import path from "path";

/**
 * A dictionary to store comments, indexed by their IDs.
 * @type {Record<string, Comments>}
 */
let commentsDict: Record<string, Comments> = {};

/**
 * Loads data from a JSON file into the `commentsDict` dictionary.
 * @param {string} filePath - The path to the JSON file.
 */
export function loadData(filePath: string) {
    const rawData = fs.readFileSync(filePath, "utf-8");
    const data: Comments[] = JSON.parse(rawData);

    commentsDict = data.reduce((acc: Record<string, Comments>, item: Comments) => {
        acc[item.ID] = item;
        return acc;
    }, {});
}

/**
 * Saves the `commentsDict` dictionary back to a JSON file.
 * @param {string} file - The directory name containing the JSON file.
 */
export function saveData(file: string) {
    const filePath = path.join(process.cwd(), "uploads", file, "errorComment.json");

    const dataArray = Object.values(commentsDict);
    fs.writeFileSync(filePath, JSON.stringify(dataArray, null, 2), "utf-8");
}

/**
 * Initializes the `errorComment.json` file if it does not exist. If the file exists, it loads its content.
 * @param {string} file - The directory name containing the JSON file.
 */
export function initializeData(file: string) {
    const filePath = path.join(process.cwd(), "uploads", file, "errorComment.json");

    if (!fs.existsSync(filePath)) {
        console.log("errorComment.json does not exist. Creating it...");
        saveData(file);
    } else {
        loadData(filePath);
    }
}

/**
 * Adds or updates a comment in the `commentsDict` dictionary by its ID.
 * @param {string} file - The directory name containing the JSON file.
 * @param {string} id - The unique ID of the comment.
 * @param {string} comment - The content of the comment to be added or updated.
 */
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

/**
 * Retrieves a comment from the `commentsDict` dictionary by its ID.
 * @param {string} id - The unique ID of the comment.
 * @returns {string} - The comment content, or an empty string if the ID does not exist.
 */
export function getCommentByID(id: string): string {
    if (commentsDict[id]) return commentsDict[id].Comment;
    else return "";
}

/**
 * Removes a comment from the `commentsDict` dictionary by its ID and updates the JSON file.
 * @param {string} file - The directory name containing the JSON file.
 * @param {string} id - The unique ID of the comment to be removed.
 */
export function removeCommentByID(file: string, id: string) {
    if (commentsDict[id]) {
        delete commentsDict[id];
        saveData(file);
    } else {
        console.log(id + " not yet commented");
    }
}

/**
 * Marks an object in the specified JSON file with a given status based on its ID.
 * @param {string} file - The directory name containing the JSON file.
 * @param {string} ID - The unique ID of the object to be modified.
 * @param {string} location - The relative path to the JSON file within the specified directory.
 * @throws {Error} If the ID does not exist in the file.
 */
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
