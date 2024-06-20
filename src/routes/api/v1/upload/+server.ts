import type { RequestHandler } from "@sveltejs/kit";
import { promises as fs } from "fs";
import { parse } from "url";
import path from "path";
import type { ParsedUrlQuery } from "querystring";
import { checkForProjectDir } from "$lib/fileManagerHelpers";
import * as fm from "$lib/fileManager";
import * as fmh from "$lib/fileManagerHelpers";

//create the uploads directory in the root of the svelte project if it does not exist
const uploadDir = path.join(process.cwd(), "uploads");
fs.mkdir(uploadDir, { recursive: true });

/**
 * Handles POST requests to /api/v1/upload, saves the file to the uploads/?projectDir directory.
 *
 * @example to test just send a POST request with a file attached to /api/v1/upload (e.g. curl -X POST -F "file=@/path/to/file.wav" http://localhost:5173/api/v1/upload?projectDir=foobar)
 *
 * @param {Request} the request sent to the server
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request }) => {
    try {
        const contentType: string | null = request.headers.get("content-type");
        if (!contentType || !contentType.startsWith("multipart/form-data")) {
            return new Response("Content-Type muss multipart/form-data sein", {
                status: 400
            });
        }
        const formData = await request.formData();
        const file = formData.get("file") as File;
        const overwrite = formData.get("overwrite") === "true";

        //Checks if there is a file
        if (!file) {
            return new Response("Datei fehlt", { status: 400 });
        }

        if (
            typeof file !== "object" ||
            typeof file.arrayBuffer !== "function"
        ) {
            return new Response(
                "Something went wrong, we are still investigating this issue, this might be due to the usage of MacOS, please report to one of the authors if this problem occurs to you",
                { status: 400 }
            );
        }

        const arrayBuffer: ArrayBuffer = await file.arrayBuffer();
        const buffer: Buffer = Buffer.from(arrayBuffer);

        //check if the file is a wav or pdf file by checking the buffer
        const isWavFIle: boolean =
            buffer.subarray(0, 4).toString() === "RIFF" &&
            buffer.subarray(8, 12).toString() === "WAVE";
        const isPdfFile: boolean =
            buffer.subarray(0, 4).toString("hex") === "25504446";

        if (!isWavFIle && !isPdfFile && !file.name.endsWith(".pdf") && !file.name.endsWith(".wav")) {
            return new Response("Datei muss eine PDF oder WAV Datei sein", {
                status: 422
            });
        }

        //check if query param projectDir is present and if the project exists
        const paramString: ParsedUrlQuery = parse(request.url, true).query;
        if (!paramString.projectDir) {
            return new Response("Projektname param fehlt", { status: 422 });
        }
        if (!checkForProjectDir(paramString.projectDir as string)) {
            return new Response("Projekt existiert nicht", { status: 422 });
        }

        // define the path to save the file
        const projectPath = path.join(uploadDir, paramString.projectDir as string);
        const filePath = path.join(projectPath, file.name);

        //check if the file already exists
        if (!overwrite && (await fmh.checkForFileInProjectDir(file.name, projectPath))) {
            return new Response(JSON.stringify({ message: "Datei existiert bereits", fileExists: true }), {
                status: 409
            });
        }

        //add the file to the project
        await fm.addFileToProject(file, paramString.projectDir as string);

        return new Response(JSON.stringify({ message: "Gespeichert" }), {
            status: 200
        });
    } catch (error) {
        console.error("Error:", error);
        return new Response("Internal server error", { status: 500 });
    }
};

/**
 * Handles everything but POST as a fallback
 *
 * @param {Request} the request sent to the server
 * @returns {Response} the response message
 */
export const fallback: RequestHandler = async ({ request }) => {
    return new Response(
        `Your ${request.method} request won't be handled. This is an API Endpoint for POST`,
        { status: 405 }
    );
};
