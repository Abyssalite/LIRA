// src/routes/api/queue/get/+server.ts
import type { RequestHandler } from '@sveltejs/kit';
import { Queue } from '$lib/cutQueue';

export const GET: RequestHandler = async ({ url }) => {
    try {
        const project = url.searchParams.get('project');
        const session = url.searchParams.get('session');

        if (!project || !session) {
            return new Response('Missing required parameters', { status: 400 });
        }

        const queue = Queue.get(project, session);
        return new Response(JSON.stringify(queue), { status: 200 });
    } catch (error) {
        console.error('Error fetching queue:', error);
        return new Response('Error fetching queue', { status: 500 });
    }
};
