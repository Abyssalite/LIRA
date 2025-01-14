import { Queue } from "$lib/cutQueue";
import { cutAudio } from "$lib/cutAudio";
import type { RequestEvent } from "@sveltejs/kit";

export async function POST({ request }: RequestEvent) {
    try {
        const { project, session } = await request.json();

        if (!project || !session) {
            return new Response("Missing project or session in request", { status: 400 });
        }

        const queue = Queue.get(project, session);

        if (!queue.wavPath) {
            return new Response("no wav file path found in the queue", { status: 404 });
        }

        await cutAudio(queue);

        return new Response("queue executed successfuly", { status: 200 });
    } catch (error) {
        const errorString = error as string;
        return new Response("failed to execute queue: $(errorString", { status: 500 });
    }
}
