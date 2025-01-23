import { deleteSessionItems } from "$lib/deleteSessionItems";
import type { RequestHandler } from "@sveltejs/kit";

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { projectName } = await request.json();

        if (!projectName) {
            return new Response("Missing projectName in request", {
                status: 400
            });
        }

        deleteSessionItems(projectName);

        return new Response("deleting process startet succesfully", {
            status: 400
        });
    } catch (error) {
        console.error(error);
        return new Response("Error processing the request", {
            status: 500
        });
    }
};
