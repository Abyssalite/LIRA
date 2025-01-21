import { Queue } from "$lib/cutQueue";
import { cutAudio } from "$lib/cutAudio";
import type { RequestHandler } from "@sveltejs/kit";

/**
 * Post handler to process audio cutting request.
 *
 * Expects a json body containing project and session name.
 * Then it retrieves the associated queue and checks if the wav file path in the queue exists.
 * If the wav file path is found, the function proceeds to execute the audio cutting process.
 *
 * @param request- the request event containing the json body
 * @returns Response - indicationg the success or failure of the operation
 */
export const POST: RequestHandler = async ({ request }) => {
    try {
        console.log(request.json());
        const { project, session } = await request.json();

        if (!project || !session) {
            return new Response(
                JSON.stringify({ error: "Missing project or session in request" }),
                { status: 400 }
            );
        }

        const queue = await Queue.get(project, session);

        if (!queue.wavPath) {
            return new Response(JSON.stringify({ error: "No wav file path found in the queue" }), {
                status: 404
            });
        }

        await cutAudio(queue);

        return new Response(JSON.stringify({ message: "Queue executed successfully" }), {
            status: 200
        });
    } catch (error) {
        console.error("Error executing queue:", error);
        return new Response(
            JSON.stringify({ error: `Failed to execute queue: ${String(error)}` }),
            { status: 500 }
        );
    }
};
