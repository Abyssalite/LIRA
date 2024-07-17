import { parse } from "comment-parser";
import fs from "fs";

function printTag(tag) {
    switch (tag.tag) {
        case "returns":
            console.log(`Returns: ${tag.name} ${tag.description}`);
            break;
        case "throws":
            console.log(`Throws: ${tag.name} ${tag.description}`);
            break;
        case "param":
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
        name: "",
        description: ""
    };
    switch (tag.tag) {
        case "returns":
            tagInfo.type = "Returns";
            tagInfo.name = tag.name;
            tagInfo.description = tag.description;
            break;
        case "throws":
            tagInfo.type = "Throws";
            tagInfo.name = tag.name;
            tagInfo.description = tag.description;
            break;
        case "param":
            tagInfo.type = "Param";
            tagInfo.name = tag.name;
            tagInfo.description = tag.description;
            break;
        default:
            // Handle all others tag types generically for now... 
            // Probably will not need them at all.
            tagInfo.type = tag.tag;
            tagInfo.name = tag.name;
            tagInfo.description = tag.description;
            break;
    }

    return tagInfo;
}

export function printBlockInfo(blockInfo) {
    console.log(blockInfo.signature);
    console.log(blockInfo.description);
    blockInfo.tags.forEach((tag) => console.log(`${tag.type}: ${tag.description}`));
    console.log("\n");
}

function extractBlockInfo(block, source, sourcePath) {
    // Get name / signature of function
    // First, get the line that contains the signature (first line
    // after end of comment)
    const lineNumber = block.source[block.source.length - 1].number;
    // Get the actual line here from the original source, replace annoying
    // bloat and trim it down.
    const signature = source
        .split("\n")
        [lineNumber + 1].replaceAll(/{|function|export|async/gi, "")
        .trim();
    // Get description of function.
    const description = block.description;
    // Get all tags of block.
    let tags = [];
    block.tags.forEach((tag) => tags.push(extractTagInfo(tag)));

    // Save and return in blockInfo struct
    let blockInfo = {
        signature: "",
        description: "",
        tags: [],
        sourceFile: "",
        lineNumber: 0
    };
    blockInfo.signature = signature;
    blockInfo.description = description;
    blockInfo.tags = tags;
    blockInfo.lineNumber = lineNumber + 2; // The magic number
    blockInfo.sourceFile = sourcePath;

    return blockInfo;
}

export function parseComments(sourcePath) {
    let source = fs.readFileSync(sourcePath).toString();

    let blockInfos = [];

    let parsed = parse(source, sourcePath);
    parsed.forEach((block) => blockInfos.push(extractBlockInfo(block, source, sourcePath)));

    return blockInfos;
}
