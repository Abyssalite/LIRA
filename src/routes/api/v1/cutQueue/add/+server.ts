// src/routes/api/queue/add/+server.ts
import type { RequestHandler } from "@sveltejs/kit";
import { Queue } from "$lib/cutQueue";

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { project, session, wavPath, action } = await request.json();
        if (!project || !session || !wavPath || !action) {
            return new Response("Missing required fields", { status: 400 });
        }

        const queue = Queue.get(project, session);
        queue.wavPath = wavPath; // Update wavPath if provided
        const result = await queue.addAction(action); // Enthält { queue, actionExists }
        return new Response(
            JSON.stringify({ queue: result.queue, actionExists: result.actionExists }),
            { status: 200 }
        );
    } catch (error) {
        console.error("Error adding action:", error);
        return new Response("Error adding action", { status: 500 });
    }
};
