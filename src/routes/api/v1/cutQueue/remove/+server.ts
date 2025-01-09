// src/routes/api/queue/remove/+server.ts
import type { RequestHandler } from "@sveltejs/kit";
import { Queue } from "$lib/cutQueue";

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { project, session, action } = await request.json();
        if (!project || !session || !action) {
            return new Response("Missing required fields", { status: 400 });
        }

        const queue = Queue.get(project, session);
        await queue.removeAction(action);

        return new Response(JSON.stringify(queue), { status: 200 });
    } catch (error) {
        console.error("Error removing action:", error);
        return new Response("Error removing action", { status: 500 });
    }
};
