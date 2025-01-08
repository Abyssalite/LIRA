// src/routes/api/queue/clear/+server.ts
import type { RequestHandler } from "@sveltejs/kit";
import { Queue } from "$lib/cutQueue";

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { project, session } = await request.json();
        if (!project || !session) {
            return new Response("Missing required fields", { status: 400 });
        }

        const queue = Queue.get(project, session);
        await queue.clear();

        return new Response(JSON.stringify(queue), { status: 200 });
    } catch (error) {
        console.error("Error clearing queue:", error);
        return new Response("Error clearing queue", { status: 500 });
    }
};
