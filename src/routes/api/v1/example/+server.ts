import { error } from "@sveltejs/kit";

/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
    if (!url.searchParams.get("zahl")) throw error(400, "zahl is required");
    const zahl = Number(url.searchParams.get("zahl"));

    return new Response(String(zahl));
}

export async function POST({ request }) {
    // const headers = request.headers;

    if (!request.body) throw error(400, "No body provided");
    const body = await request.json();

    throw error(404, "Not implemented but body was: " + JSON.stringify(body));
}
