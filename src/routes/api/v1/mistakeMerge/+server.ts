import type { RequestHandler } from "@sveltejs/kit";
import { mistakeMerge } from "$lib/mistakeMerge";


export const POST: RequestHandler = async ({ request }) => {
    try {
        const { timeTolerance, json } = await request.json();
        const result = mistakeMerge(json, timeTolerance);
        return new Response(JSON.stringify(result), {
            status: 200,
            headers: {
                "Content-Type": "text/plain; charset=utf-8"
            }
        });
    } catch (error) {
        return new Response(`error: ${String(error)}`, {
            status: 500,
            headers: {
                "Content-Type": "text/plain; charset=utf-8"
            }
        });
    }
};
