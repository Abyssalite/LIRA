import { error, type RequestEvent } from "@sveltejs/kit";
import projekte from "../../../../../static/upload/projekte.json";

/**
 * Handles GET requests to retrieve project data based on query parameters.
 *
 * @param url - The request event object provided by SvelteKit.
 * @returns A JSON response with the project data or an error message.
 */
export function GET({ url }: RequestEvent): Response {
    //Extract "id" and "name" query parameters from the URL
    const id: string | null = url.searchParams.get("id");
    const name: string | null = url.searchParams.get("name");

    // if "id" provided find project with matching "id", else error
    if (id) {
        const projekt = projekte.find((p: { id: string }) => p.id === id);
        if (projekt) {
            return new Response(JSON.stringify(projekt), {
                headers: { "Content-Type": "application/json" }
            });
        } else {
            return new Response("no project found", { status: 404 });
        }
    }

    // if "name" provided find project with matching "name", else error
    if (name) {
        const projekt = projekte.find((p: { name: string }) => p.name === name);
        if (projekt) {
            return new Response(JSON.stringify(projekt), {
                headers: { "Content-Type": "application/json" }
            });
        } else {
            return new Response("no project found", { status: 404 });
        }
    }

    // if neither "id", "name" provided, throw error
    throw error(400, "either name or id is required");
}
