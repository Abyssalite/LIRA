import fs from "fs";
import { parseComments, printBlockInfo } from "./parse.js";

const templateHeadPath = "./genDocs/template_head.html";
const templateHead = fs.readFileSync(templateHeadPath).toString();

const templateBlockPath = "./genDocs/template_block.html";
const templateBlock = fs.readFileSync(templateBlockPath).toString();

const sourcePath = "./src/lib/fileManagerHelpers.ts";
const source = fs.readFileSync(sourcePath).toString();

let blocks = parseComments(source);

// blocks.forEach((block) => printBlockInfo(block));
// console.log(blocks);

function buildBlockHTML(blockInfo) {
    let html = templateBlock + "";

    // Replace all the placeholders with the actual values
    // found in the blockInfo struct
    return html
        .replaceAll("{FunctionName}", blockInfo.signature)
        .replaceAll("{Description}", blockInfo.description);
}

function buildHTML(blockInfos) {
    // Prepare the head of the html file...
    let html = templateHead + "\n    <body>\n";

    // Now paste the html block for each comment
    blockInfos.forEach((block) => (html += buildBlockHTML(block)));

    // Done, close html and return.
    html = html + "\n    </body>\n</html>\n";

    return html;
}

console.log(buildHTML(blocks));
