// This tool is a work in progress and not integrated yet.

import * as template from "./templates.js";
import { parseComments, parseComponentComment } from "./parse.js";
import { glob } from "glob";

const allTypeScriptPaths = await glob("src/**/*.ts");
const allSveltePaths     = await glob("src/**/*.svelte");

// Escape all html special characters in the given string.
// Additonally, replace all newlines with <br>
function escapeHTML(string) {
    return string.replaceAll('&', '&amp;')
                 .replaceAll('<', '&lt;')
                 .replaceAll('>', '&gt;')
                 .replaceAll('"', '&quot;')
                 .replaceAll("'", '&#039;');
}

// Quick and simple string hash function, used exclusivly for Table of contents
function hashCode(s) {
    var h = 0, l = s.length, i = 0;
    if ( l > 0 )
        while (i < l)
            h = (h << 5) - h + s.charCodeAt(i++) | 0;
    return h;
};

function buildBlockHTML(blockInfo) {
    let html = template.blockHead + "";

    // Escape any html characters inside every field we wish to write out
    blockInfo.signature   = escapeHTML(blockInfo.signature);
    blockInfo.description = escapeHTML(blockInfo.description);
    blockInfo.sourceFile  = escapeHTML(blockInfo.sourceFile);
    blockInfo.tags.forEach((tag) => {
        tag.description = escapeHTML(tag.description);
        tag.name        = escapeHTML(tag.name);
    });

    // Additionally, we wish to keep any line breaks and indentation in function signatures.
    blockInfo.signature = blockInfo.signature.replaceAll("\n", "<br>")
                                             .replaceAll("    ", "&ensp;");

    // Now, build the list of parameters. First, filter all
    // tags of type parameter from the list of tags.
    let params = blockInfo.tags.filter((tag) => tag.type == "Param");
    if (params.length > 0) {
        html += template.paramFieldsHead;
        params.forEach((param) => {
            let paramHtml = template.paramField
                .replaceAll("{paramName}", param.name)
                .replaceAll("{paramDescription}", param.description);
            html += paramHtml;
        });
        // Close param block...
        html += template.paramFieldsFoot;
    }

    // Always place the return tag last, makes it look nice n tidy.
    let returnTags = blockInfo.tags.filter((tag) => tag.type == "Returns");
    returnTags.forEach((returnTag) => {
        let returnHtml = template.returnField.replaceAll(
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
        html += template.genericFieldsHead;
        genericTags.forEach((tag) => {
            let paramHtml = template.genericField
                .replaceAll("{tagType}", tag.type)
                .replaceAll("{tagDescription}", `${tag.name} ${tag.description}`);
            html += paramHtml;
        });
        html += template.genericFieldsFoot;
    }

    // Add the foot of the template for this function block
    html += template.blockFoot;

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
    let html = template.fileHead;

    // Parse all jsdoc style comments
    let blockInfos = parseComments(sourcePath);

    // File might contain a component, look for it...
    let componentInfo = parseComponentComment(sourcePath);
    if(componentInfo != null) {
        html += template.genericFieldsHead;
        html += `   <p><strong> Component </strong></p>`;
        html += `   <p> ${escapeHTML(componentInfo.description)} </p>`;
        html += template.genericFieldsFoot;
    }

    if (blockInfos.length == 0 && componentInfo == null) return "";

    // Now paste the html block for each comment
    blockInfos.forEach((block) => (html += buildBlockHTML(block)));

    html += template.fileFoot;

    html = html.replaceAll("{sourceFile}", sourcePath)
               .replaceAll("{idCode}", String(hashCode(sourcePath)));

    return html;
}

function buildHTML() {
    // Prepare the head of the html document
    let html = template.head;
    let componentComments = [];

    const allPaths = allTypeScriptPaths.concat(allSveltePaths);

    // Collect the data for the TOC here.
    let tocList = [];
    allPaths.forEach((sourcePath) => {
        if(buildFileHTML(sourcePath) != "") {
            let entry = {
                name: "",
                code:  0
            };
            entry.name = sourcePath;
            entry.code = hashCode(sourcePath);
            tocList.push(entry);
        }
    });

    // Build TOC html
    html += template.tocHead;
    tocList.forEach(entry => {
        html += `<div><a href="#${String(entry.code)}"> ${entry.name} </a></div>\n`;
    });
    html += template.tocFoot;

    // Parse comments here
    allPaths.forEach((sourcePath) => {
        html += buildFileHTML(sourcePath);
    });

    // Done, close html and return.
    html += template.foot;

    return html;
}

console.log(buildHTML());
