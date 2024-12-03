import type { RequestHandler } from "@sveltejs/kit";
import { mistakeMerge } from "$lib/mistakeMerge";
import path from "path";
export const GET: RequestHandler = () => {
    mistakeMerge(path.join(process.cwd() + "/tests/data/comparator.json"), 1);
    return new Response("hallo", {
        headers: {
            "Content-Type": "text/plain; charset=utf-8"
        }
    });
};

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { timeTolerance, jsonPath } = await request.json();
        mistakeMerge(jsonPath, timeTolerance);
        return new Response(jsonPath, {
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
