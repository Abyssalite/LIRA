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
            tagInfo.description = tag.description.replaceAll(/\{|\}/gi, "")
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

    // Strip any annoying prefixing `-` or whitespace from the descriptions.
    tagInfo.description = tagInfo.description.replace("-", "").trim();

    return tagInfo;
}

export function printBlockInfo(blockInfo) {
    console.log(blockInfo.signature);
    console.log(blockInfo.description);
    blockInfo.tags.forEach((tag) => console.log(`${tag.type}: ${tag.description}`));
    console.log("\n");
}

// Extract the relevant info we need from the block objects provided
// by the comment-parser lib.
function extractBlockInfo(block, source, sourcePath) {
    // Get name / signature of function
    // First, get the line that contains the signature (first line
    // after end of comment)
    const lineNumber = block.source[block.source.length - 1].number;

    // It gets a bit hacky here, but as long as its tailored to our needs
    // it should be quite alright. 
    // Get the actual line from the original source. Determine whether its 
    // a function or something else etc.
    let signature = "default_signature";
    let signatureLineIndex = lineNumber + 1;
    const sourceLines = source.split("\n");
    let signatureString = sourceLines[signatureLineIndex] + "\n";

    // If we parse a function...
    if(signatureString.search("function") != -1 || signatureString.search("interface") != -1) {
        // Iteratively add the following lines until we find the beginning
        // of the function body
        while(signatureString.search("{\n") == -1) {
            signatureLineIndex += 1;
            signatureString += sourceLines[signatureLineIndex] + "\n";
        }
        signatureString = signatureString.substr(0, signatureString.lastIndexOf("{\n"));

        // Trim any unwanted symbols...
        signature = signatureString.replaceAll(/export/gi, "")
                                   .trim();
    } else if(signatureString.search("=>") != -1) { 
        signatureString = signatureString.substr(0, signatureString.lastIndexOf("=>"));
        signature = signatureString.replaceAll(/export/gi, "")
    } else {  // Just take the line and be done.
        signature = signatureString;
    }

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

// Parse all jsdoc comments inside a given file.
export function parseComments(sourcePath) {
    let source = fs.readFileSync(sourcePath).toString();

    let blockInfos = [];

    let parsed = parse(source, sourcePath);
    parsed.forEach((block) => blockInfos.push(extractBlockInfo(block, source, sourcePath)));

    return blockInfos;
}

// Parse the doc comment inside a svelte component. There is a max of one per file.
// Return `null` if there is none.
export function parseComponentComment(sourcePath) {
    let source = fs.readFileSync(sourcePath).toString();

    let componentInfo = {
        description: "",
    };

    // Find the beginning of the comment (if present)
    const beginTag = "@component";
    let commentBeginPos = source.search(beginTag);
    if(commentBeginPos == -1) return null;
    let commentString   = source.substr(commentBeginPos + beginTag.length);
    
    // Find the end of the comment.
    let commentEndPos   = commentString.search("-->");
    commentString = commentString.substr(0, commentEndPos);
    
    // And strip any whitespace.
    commentString = commentString.trim();

    componentInfo.description = commentString;

    return componentInfo;
}
