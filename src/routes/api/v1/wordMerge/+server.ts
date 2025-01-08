import { wordMerge } from '$lib/wordMerge';
import fs from 'fs/promises';
import { textToWords } from './helpers';

/**
 * Handles the POST request to process and merge words.
 * @param {import('@sveltejs/kit').RequestEvent} event
 * @returns {Promise<Response>}
 */
export async function POST({ request }) {
    try {
        let voskAudioData: { start: number; end: number; word: string; conf: number }[] = [];

        const { skript, audio } = await request.json();

        if (!skript || !audio) {
            return new Response('Missing skript or audio in request', {
                status: 400,
            });
        }

        // Read audio data
        const voskDataString = await fs.readFile(`uploads/${audio}`, 'utf8');
        const voskData: { partial?: string; text: string; result: [] }[] =
        JSON.parse(voskDataString);

        for (const data of voskData.filter((data) => data.partial || data.text)) {
            for (const word of data.result ?? []) {
                voskAudioData.push(word);
            }
        }

        // Read script data
        const skriptData = await fs.readFile(`uploads/${skript}`, 'utf8');

        // Process and merge
        const wordsB = textToWords(skriptData);
        const result = wordMerge(voskAudioData, skriptData);

        // Return response
        return new Response(JSON.stringify(result), {
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (error) {
        const errorString = error as string;
        return new Response(`Failed to merge words: ${errorString}`, {
            status: 500,
        });
    }
}



