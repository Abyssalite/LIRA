import type { RequestHandler } from './$types';
import fs from "fs";

/**
 * Handles file download requests by serving a .wav file
 * @param {Request} request - The request sent to the server
 * @returns {Response} The response containing the .wav file or an error message
 */
export const GET: RequestHandler = ({ url }) => {
    const filePath = url;

    try {
        const file = fs.readFileSync(filePath);
        return new Response(file, {
            headers: {
                "Content-Type": "audio/wav",
                "Content-Disposition": 'attachment; filename="test.wav"'
            }
        });
    } catch (err) {
        return new Response("File not found", { status: 404 });
    }
};
