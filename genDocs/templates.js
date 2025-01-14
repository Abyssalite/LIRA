// Keeping all snippets and bits of s here for easy
// access.

// Head of entire HTML document. Contains CSS info.
export const head = `
<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Documentation</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                margin: 0;
                padding: 0;
                background-color: #f4f4f4;
            }
            .tocContainer {
                max-width: 800px;
                margin: 10px auto;
                padding: 20px;
                background: #fff;
                box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
            }
            .tocContainer h1 {
                margin-top: 0;
                font-size: 2.3em;
                text-align: center;
                color: #000;
            }
            .tocContainer a {
                margin-top: 1;
                text-align: center;
            }
            .container {
                max-width: 800px;
                margin: 20px auto;
                padding: 20px;
                background: #fff;
                box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
            }
            .block {
                margin-bottom: 20px;
                padding: 15px;
                border: 1px solid #ddd;
                border-radius: 5px;
            }
            .block h2 {
                margin-top: 0;
                font-size: 1.3em;
                color: #333;
            }
            .block p {
                margin: 5px 0;
                color: #666;
            }
            .block .params,
            .block .return {
                background: #f9f9f9;
                padding: 10px;
                border-radius: 3px;
                border: 1px solid #ddd;
            }
            .block .params ul,
            .block .return ul {
                list-style-type: none;
                padding: 0;
            }
            .block .params li,
            .block .return li {
                margin: 5px 0;
            }
        </style>
    </head>
`;

// Foot of the entire HTML document.
export const foot = `
    </body>
</html>
`;

// Head of Table of contents
export const tocHead = `
    <body>
        <div class="tocContainer">
        <h1> Table of Contents </h2>
`;

// Foot of table of contents
export const tocFoot = `
        </div>
    </body>
`;

// Beginning and end of the list of parameters.
// Contained within a function doc block.
export const paramFieldsHead = `
                <div class="params">
                    <p><strong>Params: </strong></p>
`;

export const paramFieldsFoot = `
                </div>
`;

// Contains name and description of a single parameter. Contained within
// ParamsHead/Foot block.
export const paramField = `
                    <ul>
                        <li><strong>{paramName}: </strong>{paramDescription}</li>
                    </ul>
`;

// Contains description of return value.
export const returnField = `
                <div class="return">
                    <ul>
                        <li><strong>Returns: </strong>{returnDescription}</li>
                    </ul>
                </div>
`;

// Beginning and end of a block of generic tags. These are contained within
// a function doc block and misc doc tags (@interal, @example, ...) are
// enumerated within.
export const genericFieldsHead = `
                <div class="params">
`;

export const genericFieldsFoot = `
                </div>
`;
// Place this inside GenericTagsHead/Foot block. Displays a misc tag
export const genericField = `
                    <ul>
                        <li><strong>{tagType}: </strong>{tagDescription}</li>
                    </ul>
`;

// Beginning and end of a file block, which contains several function doc blocks,
// of those functions defined within the file.
export const fileHead = `
    <body>
        <div class="container" id="{idCode}">
        <h2>{sourceFile}</h2>
`;
export const fileFoot = `
        </div>
    </body>
`;

// Beginning and end of doc block for one single function.
// Contains several various amounts of various tags
// (params, return, etc)
export const blockHead = `
            <div class="block">
                <p>{sourceFile}::{lineNumber}</p>
                <h2>{functionName}</h2> 
                <p><strong>Description: </strong>{description}</p>
`;

export const blockFoot = `
            </div>
`;
