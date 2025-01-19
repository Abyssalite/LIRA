import type { RequestHandler } from "@sveltejs/kit";
import { promises as fs } from "fs";
import { parse } from "url";
import path from "path";
import type { ParsedUrlQuery } from "querystring";
import { checkForProjectDir } from "$lib/fileManagerHelpers";
import * as fm from "$lib/fileManager";
import Ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";

// Create the uploads directory in the root of the Svelte project if it does not exist
const uploadDir = path.join(process.cwd(), "uploads");
await fs.mkdir(uploadDir, { recursive: true });

/**
 * Converts an MP3 file to WAV.
 * @param {string} inputPath - The input MP3 file path.
 * @param {string} outputPath - The output WAV file path.
 * @returns {Promise<void>}
 */
async function convertMp3ToWav(inputPath: string, outputPath: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
        console.log(`Start converting ${inputPath} to ${outputPath}`);
        Ffmpeg(inputPath)
            .setFfmpegPath(ffmpegPath.path)
            .audioFrequency(8000)
            .audioChannels(1)
            .output(outputPath)
            .on("end", () => {
                console.log(`Finished converting: ${inputPath} -> ${outputPath}`);
                resolve();
            })
            .on("error", (err: Error) => {
                console.error("Error during conversion:", err.message);
                reject(new Error("Error converting MP3 to WAV"));
            })
            .run();
    });
}

/**
 * Handles POST requests to /api/v1/upload, saves the file to the uploads/?projectDir directory.
 * If the file is an MP3, it converts it to WAV before saving.
 * @param {Request} the request sent to the server
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request }) => {
    try {
        const contentType: string | null = request.headers.get("content-type");
        if (!contentType?.startsWith("multipart/form-data")) {
            return new Response("Content-Type muss multipart/form-data sein", { status: 400 });
        }
        const formData = await request.formData();
        const file = formData.get("file") as File | undefined;

        // Checks if there is a file
        if (!file) {
            return new Response("Datei fehlt", { status: 400 });
        }

        if (typeof file !== "object" || typeof file.arrayBuffer !== "function") {
            return new Response(
                "Something went wrong, we are still investigating this issue, " +
                    "this might be due to the usage of MacOS," +
                    "please report to one of the authors if this problem occurs to you",
                { status: 400 }
            );
        }

        const arrayBuffer: ArrayBuffer = await file.arrayBuffer();
        const buffer: Buffer = Buffer.from(arrayBuffer);

        // Check if the file is a WAV or MP3 file
        const isWavFile: boolean =
            buffer.subarray(0, 4).toString() === "RIFF" &&
            buffer.subarray(8, 12).toString() === "WAVE";
        const isMp3File: boolean =
            buffer.subarray(0, 3).toString("hex") === "494433"; // MP3 header 'ID3'

        if (!isWavFile && !isMp3File) {
            return new Response("Datei muss eine WAV oder MP3 Datei sein", { status: 422 });
        }

        // If it's an MP3, convert it to WAV
        const paramString: ParsedUrlQuery = parse(request.url, true).query;
        const sessionParam: string | undefined = paramString.session as string;
        if (!paramString.projectDir) {
            return new Response("Projektname param fehlt", { status: 422 });
        }
        if (!sessionParam) {
            return new Response("Session param fehlt", { status: 422 });
        }
        if (!checkForProjectDir(paramString.projectDir as string)) {
            return new Response("Projekt existiert nicht", { status: 422 });
        }

        // If it's MP3, convert to WAV before saving
        let filePath: string;
        let fileName: string;
        if (isMp3File) {
            const mp3FilePath = path.join(uploadDir, `${file.name}`);
            filePath = mp3FilePath.replace(".mp3", ".wav");
            fileName = file.name.replace(".mp3", ".wav");

            // Save the original MP3 file
            await fs.writeFile(mp3FilePath, buffer);
            
            // Convert MP3 to WAV using fluent-ffmpeg
            await convertMp3ToWav(mp3FilePath, filePath);
        } else {
            // If it's already WAV, just save it
            filePath = path.join(uploadDir, `${file.name}`);
            fileName = file.name;
            await fs.writeFile(filePath, buffer);
        }

        // Read the file content to pass to addFileToProject
        const fileContent = await fs.readFile(filePath);

        // Create a new File object
        const newFile = new File([fileContent], fileName, { type: "audio/wav" });

        // Add the file to the project
        await fm.addFileToProject(newFile, paramString.projectDir as string, sessionParam);

        return new Response(JSON.stringify({ message: "Gespeichert" }), { status: 200 });
    } catch (error) {
        return new Response(String(error), { status: 500 });
    }
};

/**
 * Handles everything but POST as a fallback
 * @param {Request} the request sent to the server
 * @returns {Response} the response message
 */
export const fallback: RequestHandler = ({ request }) => {
    return new Response(
        `Your ${request.method} request won't be handled. This is an API Endpoint for POST.`,
        { status: 405 }
    );
};


