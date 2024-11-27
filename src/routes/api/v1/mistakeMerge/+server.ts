import type { RequestHandler } from "@sveltejs/kit";
import { mistakeMerge } from "$lib/mistakeMerge";

export const GET: RequestHandler = () => {
    mistakeMerge("comparator.json", 1);
    return new Response("hallo", {
        headers: {
            "Content-Type": "text/plain; charset=utf-8"
        }
    });
};
