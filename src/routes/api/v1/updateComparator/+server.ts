import { updateComparator } from "$lib/updateComparator";
import type { RequestHandler } from "@sveltejs/kit";

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { exportAudioPath } = await request.json();

        if (!exportAudioPath) {
            return new Response("Missing exportAudioPath in request", {
                status: 400
            });
        }

        updateComparator(exportAudioPath);

        return new Response("Audio processing started successfully", {
            status: 400
        });
    } catch (error) {
        console.error(error);
        return new Response("Error processing the request", {
            status: 500
        });
    }
};
