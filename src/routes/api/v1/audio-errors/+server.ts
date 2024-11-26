import type { RequestHandler } from "@sveltejs/kit";

export const POST: RequestHandler = async ({ request }) => {
    return new Response("");
};

export const GET: RequestHandler = ({ url }) => {
    return new Response("");
};
