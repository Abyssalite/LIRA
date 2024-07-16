import { parse } from "comment-parser";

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
        description: ""
    };
    switch (tag.tag) {
        case "returns":
            tagInfo.type = "Returns";
            tagInfo.description = `${tag.name} ${tag.description}`;
            break;
        case "throws":
            tagInfo.type = "Throws";
            tagInfo.description = `${tag.name} ${tag.description}`;
            break;
        case "param":
            tagInfo.type = "Param";
            tagInfo.description = `${tag.name} ${tag.description}`;
            break;
        default:
            // Handle all others generiacally for now... Probably
            // will not need them at all.
            tagInfo.type = tag.tag;
            tagInfo.description = `${tag.name} ${tag.description}`;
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

function extractBlockInfo(block, source) {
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
        tags: []
    };
    blockInfo.signature = signature;
    blockInfo.description = description;
    blockInfo.tags = tags;

    return blockInfo;
}

export function parseComments(source) {
    let blockInfos = [];
    
    let parsed = parse(source);
    parsed.forEach((block) => blockInfos.push(extractBlockInfo(block, source)));

    return blockInfos;
}
