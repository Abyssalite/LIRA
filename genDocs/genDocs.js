// This tool is a work in progress and not integrated yet.

import fs from "fs";
import * as template from "./templates.js";
import { parseComments, parseComponentComment } from "./parse.js";
import { glob } from "glob";

const allTypeScriptPaths = await glob("src/**/*.ts");
const allSveltePaths     = await glob("src/**/*.svelte");

function buildBlockHTML(blockInfo) {
    let html = template.templateBlockHead + "";

    // Now, build the list of parameters. First, filter all
    // tags of type parameter from the list of tags.
    let params = blockInfo.tags.filter((tag) => tag.type == "Param");
    if (params.length > 0) {
        html += template.templateParamsHead;
        params.forEach((param) => {
            let paramHtml = template.templateParam
                .replaceAll("{paramName}", param.name)
                .replaceAll("{paramDescription}", param.description);
            html += paramHtml;
        });
        // Close param block...
        html += template.templateParamsFoot;
    }

    // Always place the return tag last, makes it look nice n tidy.
    let returnTags = blockInfo.tags.filter((tag) => tag.type == "Returns");
    returnTags.forEach((returnTag) => {
        let returnHtml = template.templateReturn.replaceAll(
            "{returnDescription}",
            `${returnTag.name} ${returnTag.description}`
        );
        html += returnHtml;
    });

    // For the rest of the tags, simply use the generic tag template
    let genericTags = blockInfo.tags.filter((tag) => {
        return tag.type != "Param" && tag.type != "Returns";
    });
    if (genericTags.length > 0) {
        html += template.templateGenericTagsHead;
        genericTags.forEach((tag) => {
            let paramHtml = template.templateGenericTag
                .replaceAll("{tagType}", tag.type)
                .replaceAll("{tagDescription}", `${tag.name} ${tag.description}`);
            html += paramHtml;
        });
        html += template.templateGenericTagsFoot;
    }

    // Add the foot of the template for this function block
    html += template.templateBlockFoot;

    // Replace all the placeholders with the actual values
    // found in the blockInfo struct
    return html
        .replaceAll("{functionName}", blockInfo.signature)
        .replaceAll("{description}", blockInfo.description)
        .replaceAll("{sourceFile}", blockInfo.sourceFile)
        .replaceAll("{lineNumber}", blockInfo.lineNumber);
}

// Build HTML code for one source file.
function buildFileHTML(sourcePath) {
    // Begin of the files html section
    let html = template.templateFileHead;

    // Parse all jsdoc style comments
    let blockInfos = parseComments(sourcePath);

    // File might contain a component, look for it...
    let componentInfo = parseComponentComment(sourcePath);
    if(componentInfo != null) {
        html += template.templateGenericTagsHead;
        html += `   <p><strong> Component </strong></p>`;
        html += `   <p> ${componentInfo.description} </p>`;
        html += template.templateGenericTagsFoot;
    }

    if (blockInfos.length == 0 && componentInfo == null) return "";

    // Now paste the html block for each comment
    blockInfos.forEach((block) => (html += buildBlockHTML(block)));

    html += template.templateFileFoot;

    html = html.replaceAll("{sourceFile}", sourcePath);

    return html;
}

function buildHTML() {
    // Prepare the head of the html document
    let html = template.templateHead;
    let componentComments = [];

    allTypeScriptPaths.forEach((sourcePath) => {
        html += buildFileHTML(sourcePath);
    });

    allSveltePaths.forEach((sourcePath) => {
        html += buildFileHTML(sourcePath);
    });

    // Done, close html and return.
    html += template.templateFoot;

    return html;
}

console.log(buildHTML());
