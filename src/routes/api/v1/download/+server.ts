import fs from "fs";
import path from "path";
import { error, type RequestHandler } from "@sveltejs/kit";

/**
 * Handles GET requests to retrieve an audio file from the server.
 * @param url - The URL containing query parameters for project and session.
 * @returns A response with the requested audio file.
 */
export const GET: RequestHandler = ({ url }) => {
    const project = url.searchParams.get("project");
    const session = url.searchParams.get("session");

    if (!project || !session) {
        throw new Error("Project or session is missing.");;
    }

    const projectPath = path.join("uploads", project, session);

    try {
        const files = fs.readdirSync(projectPath);
        const audioFile = files.find((file) => file.endsWith(".wav"));

        if (!audioFile) {
            throw new Error("No audio file found.");;
        }

        const filePath = path.join(projectPath, audioFile);

        return new Response(fs.readFileSync(filePath), {
            headers: {
                "content-type": "audio/wav",
                "content-disposition": `attachment; filename="${audioFile}"`
            }
        });
    } catch (err) {
        throw new Error("Failed to read directory.");
    }
};
