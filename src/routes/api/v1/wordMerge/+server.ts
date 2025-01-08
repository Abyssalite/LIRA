import { wordMerge } from "$lib/wordMerge";
import fs from "fs/promises";
import { textToWords } from "./helpers";

/**
 * Handles the POST request to process and merge words.
 * @param {import('@sveltejs/kit').RequestEvent} event
 * @returns {Promise<Response>}
 */
export async function POST({ request }) {
    try {
        const { skript, audio } = await request.json();

        if (!skript || !audio) {
            return new Response("Missing skript or audio in request", {
                status: 400
            });
        }

        // Read audio data
        const voskDataString = await fs.readFile(`uploads/${audio}`, "utf8");
        const voskData: { partial?: string; text: string; result: [] }[] =
            JSON.parse(voskDataString);

        const voskAudioData = voskData.reduce((acc, { result }) => acc.concat(result), []);

        // Read script data
        const skriptData = await fs.readFile(`uploads/${skript}`, "utf8");

        // Process and merge
        const skriptWords = textToWords(skriptData);
        const result = wordMerge(voskAudioData, skriptWords);

        // Return response
        return new Response(JSON.stringify({ result, skriptWords }), {
            headers: { "Content-Type": "application/json" }
        });
    } catch (error) {
        const errorString = error as string;
        return new Response(`Failed to merge words: ${errorString}`, {
            status: 500
        });
    }
}
