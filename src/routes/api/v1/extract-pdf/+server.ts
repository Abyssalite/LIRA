import type { RequestHandler } from '@sveltejs/kit';
import pdfParse from 'pdf-parse';
import fs from 'fs';

export const POST: RequestHandler = async ({ request }) => {
    const data = await request.formData();
    const file = data.get('file') as File;

    if (!file) {
        return {
            status: 400,
            body: { error: 'File not provided' }
        };
    }

    const buffer: ArrayBuffer = await file.arrayBuffer();
    const dataBuffer: Buffer = Buffer.from(buffer);

    try {
        const pdfData = await pdfParse(dataBuffer);
        fs.writeFileSync('/Users/ULLI/Documents/output.txt', pdfData.text, 'utf8'	);
        return new Response(JSON.stringify({
            text: pdfData.text
        }));
    } catch (error) {
        return {
            status: 500,
            body: { error: 'Failed to parse PDF' }
        };
    }

    return new Response(String(""));
}

// npm run dev
// Postman -> POST -> Body -> form-data -> key: file, value: select file -> url: http://localhost:5173/api/v1/extract-pdfl: 
// oder 
// extra Terminal: 
// curl -X POST -F "file=@path/to/your/file.pdf" http://localhost:5173/api/v1/extract-pdf (bei Linux: curl -X POST -F "file=@/path/to/your/file.pdf" http://localhost:5173/api/v1/extract-pdf)
// Beispiel: curl -X POST -F "file=@home/joris/Schreibtisch/B3.pdf" http://localhost:5173/api/v1/extract-pdf

// Fehlermedlung: Cross-site POST form submissions are forbidden mit csrf behoben 
// wenn Error, in node_modules -> pdf-parse -> index.js ändern in: let isDebugMode = false; 