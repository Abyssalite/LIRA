import type { RequestHandler } from "@sveltejs/kit";
import pdfParse from "pdf-parse";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";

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
            for (let i = 2; i < pages.length; i++) {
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
        // Remove punctuation
        text = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()«»?]/g, ""); /* eslint-disable-line */

        // Convert text to lowercase
        text = text.toLowerCase();

        // Get the project name and ensure it's a string
        const projectName = data.get("projectName");
        const tmpProjName: string = typeof projectName === "string" ? projectName : "test";

        // Save the processed text to a file
        const tmpProjName: string =
            data.get("projectName")?.toString() ?? "test"; /* eslint-disable-line */
        await fs.writeFile(path.join("uploads", tmpProjName, "/skript.txt"), text, "utf8");

        return json({ text });
    } catch (error) {
        console.log(error);
        return json({ error: "Failed to process PDF file" }, { status: 400 });
    }
};
