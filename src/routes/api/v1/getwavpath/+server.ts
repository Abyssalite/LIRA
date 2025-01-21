import type { RequestHandler } from "@sveltejs/kit";
import { readdirSync } from "fs";
import path from "path";

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { project, session } = await request.json();
        if (!project || !session) {
            return new Response("Missing required fields", { status: 400 });
        }

        const sessionDir = path.join(process.cwd(), "uploads", project, session);
        const files = readdirSync(sessionDir);
        const wavFile = files.find(
            (file) => file.endsWith(".wav") && !file.endsWith("_compressed_8000.wav")
        );

        if (!wavFile) {
            return new Response("No valid wav file found", { status: 404 });
        }

        const wavPath = path.join(process.cwd(), "uploads", project, session, wavFile);

        

        return new Response(JSON.stringify({ wavPath }), { status: 200 });
    } catch (error) {
        console.error("Error getting wav path:", error);
        return new Response("Error getting wav path", { status: 500 });
    }
};
