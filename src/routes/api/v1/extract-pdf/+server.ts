import type { RequestHandler } from "@sveltejs/kit";
import pdfParse from "pdf-parse";
import { json } from "@sveltejs/kit";
// import fs from 'fs/promises';

/**
 * Processes the uploaded PDF file, removes specific pages, headers, footnotes,
 * punctuation, and converts text to lowercase.
 * @param request - The incoming request containing the PDF file.
 * @returns Processed text from the PDF.
 */
export const POST: RequestHandler = async ({ request }) => {
    try {
        const data: FormData = await request.formData();
        const file: File | null = data.get("file") as File;

        if (!file) {
            return json({ error: "No file provided" }, { status: 400 });
        }

        const buffer: ArrayBuffer = await file.arrayBuffer();
        const dataBuffer: Buffer = Buffer.from(buffer);

        const pdfData = await pdfParse(dataBuffer);
        let text: string = pdfData.text;

        // Split text into pages
        const pages: string[] = text.split("\n\n");

        // Remove the first page (title page)
        if (pages.length > 1) {
            pages[1] = "";
        }

        // Identify and remove headers from subsequent pages
        if (pages.length > 2) {
            const firstLine: string = pages[2].split("\n")[0].replace(/\s/g, "").replace(/\d/g, "");
            for (let i: number = 2; i < pages.length; i++) {
                const lines: string[] = pages[i].split("\n");
                const currentLine: string = lines[0].replace(/\s/g, "").replace(/\d/g, "");
                if (firstLine === currentLine) {
                    lines.shift(); // Remove header
                }
                pages[i] = lines.join("\n");
            }
        }
        text = pages.join("\n\n");

        // Remove superscript numbers
        text = text.replace(/\n\d\n+/g, " ");

        // Remove two-digit superscript numbers
        text = text.replace(/\n\d\d\n+/g, " ");

        // Remove multi-line footnotes
        text = text.replace(/\n\d+.*\n+.*\n/g, " ");

        // Remove punctuation
        text = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()«»?]/g, ""); /* eslint-disable-line */

        // Convert text to lowercase
        text = text.toLowerCase();

        // Save the processed text to a file
        // fs.writeFile('/path/output.txt', text, 'utf8');

        return json({ text });
    } catch (error) {
        return json({ error: "Failed to process PDF file" }, { status: 500 });
    }
};

// Hinweise:
// Fehlermedlung: Cross-site POST form submissions are forbidden mit csrf behoben
// wenn Error, in node_modules -> pdf-parse -> index.js ändern in: let isDebugMode = false;
// PDF Services API oder PDFTron für mehr Funktionen

// Bindestrich weglassen oder Wort zusammenführen

// curl -X POST -F "file=@name.pdf" http://localhost:5173/api/v1/extract-pdf (z.B. bei Linux: curl -X POST -F "file=@/home/joris/Downloads/meinePDF.pdf" http://localhost:5173/api/v1/extract-pdf)
