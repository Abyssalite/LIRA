const source = `
import { SVELTE_URL } from "./environment";

/**
 * Inits the fileManager by creating the uploads directory and
 * the projects.json file if they do not exist.
 *  Only has to be called once at the start of the application.
 *
 */
export async function init() {
    try {
        await fetch(SVELTE_URL + "/api/v1/fileManager/init", {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while initializing the file manager." + errorString);
    }
}

/**
 * Creates a new project with the given project name. D
 * Duplicate Names will be suffixed with a (number).
 *
 * @param projectName - The name of the project to create.
 * @returns boolean to indicate if the project was created successfully.
 * @throws If an error occurs during the creation process.
 */
export async function createProject(projectName: string) {
    try {
        await fetch(SVELTE_URL + "/api/v1/fileManager/createProject", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        });
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while creating the project." + errorString);
    }
}
/**
 * Retrieves the ID of a project based on its name.
 * @param projectName - The name of the project.
 * @returns ID of the project.
 * @throws If the project does not exist.
 */
export async function getId(projectName: string) {
    try {
        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/getID", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        });

        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while getting the ID." + errorString);
    }
}`


import { parse } from 'comment-parser'

const parsed = parse(source)

// console.log(parsed)

// parsed.forEach((element) => console.log(element.description, element.tags, element.source))

function printTag(tag) {
    switch (tag.tag) {
        case 'returns':
            console.log(`Returns: ${tag.name} ${tag.description}`);
            break;
        case 'throws':
            console.log(`Throws: ${tag.name} ${tag.description}`);
            break;
        case 'param':
            console.log(`Param: ${tag.name} ${tag.description}`);
            break;
        default:
            console.log(`${tag.tag}: ${tag.name} ${tag.description}`);
            break;
    }
}

function extractTagInfo(tag) {
    let tagInfo = {
        type: "",
        description: ""

    };
    switch (tag.tag) {
        case 'returns':
            tagInfo.type = "Returns";
            tagInfo.description = `${tag.name} ${tag.description}`;
            break;
        case 'throws':
            tagInfo.type = "Throws";
            tagInfo.description = `${tag.name} ${tag.description}`;
            break;
        case 'param':
            tagInfo.type = "Param";
            tagInfo.description = `${tag.name} ${tag.description}`;
            break;
        default:
            break;
    }

    return tagInfo;
}

function printBlockInfo(blockInfo) {
    console.log(blockInfo.signature);
    console.log(blockInfo.description);
    blockInfo.tags.forEach((tag) => console.log(`${tag.type}: ${tag.description}`));
    console.log("\n");
}

function extractBlockInfo(block, source) {
    // Get name / signature of function
    // First, get the line that contains the signature (first line
    // after end of comment)
    const lineNumber = block.source[block.source.length - 1].number;
    // Get the actual line here from the original source, replace annoying
    // bloat and trim it down.
    const signature = source.split("\n")[lineNumber + 1].replaceAll(/{|export|async/gi, '').trim();
    // Get description of function.
    const description = block.description;
    // Get all tags of block.
    let tags = [];
    block.tags.forEach((tag) => tags.push(extractTagInfo(tag)));

    // Save and return in blockInfo struct
    let blockInfo = {
        signature: "",
        description: "",
        tags: []
    };
    blockInfo.signature = signature;
    blockInfo.description = description;
    blockInfo.tags = tags;
    
    return blockInfo;
}
