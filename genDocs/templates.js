// Keeping all snippets and bits of templates here for easy
// access.
export const templateHead = `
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

export const templateFoot = `
    </body>
</html>
`;

export const templateParamsHead = `
                <div class="params">
                    <p><strong>Params: </strong></p>
`;

export const templateParamsFoot = `
                </div>
`;

export const templateParam = `
                    <ul>
                        <li><strong>{paramName}: </strong>{paramDescription}</li>
                    </ul>
`;

export const templateReturn = `
                <div class="return">
                    <ul>
                        <li><strong>Returns: </strong>{returnDescription}</li>
                    </ul>
                </div>
`
export const templateGenericTagsHead = `
                <div class="params">
                    <p><strong>Info: </strong></p>
`;
export const templateGenericTagsFoot = `
                </div>
`;
export const templateGenericTag = `
                    <ul>
                        <li><strong>{tagType} </strong>{tagDescription}</li>
                    </ul>
`;

export const templateBlockHead = `
    <body>
        <div class="container">
            <div class="block">
                <p>{sourceFile}::{lineNumber}</p>
                <h2>{functionName}</h2> 
                <p><strong>Description: </strong>{description}</p>
`;

export const templateBlockFoot = `
            </div>
        </div>
    </body>
`;
