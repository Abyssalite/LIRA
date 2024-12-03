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
/**
 * 
 * @param Request, should contain the following fields:
 * - timeTolerance: number
 * - jsonPath: string to json file location
 * - inPlace: boolean, if true, the file will be saved in place, 
 *            otherwise a new file will be created
 * POST request for mistakeMerge.ts
 */
export const POST: RequestHandler = async ({ request }) => {
    try {
        const { timeTolerance, jsonPath, inPlace = false } = await request.json();
        mistakeMerge(jsonPath, timeTolerance, inPlace);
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
