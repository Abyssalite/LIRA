import fs from "fs";
import path from "path";
import { error } from "@sveltejs/kit";

export async function GET({ url }: { url: URL }): Promise<Response> {
    const project = url.searchParams.get("project");
    const session = url.searchParams.get("session");

    if (!project || !session) {
        throw error(400, "Project or session is missing.");
    }

    const projectPath = path.join("uploads", project, session);

    try {
        const files = fs.readdirSync(projectPath);
        const audioFile = files.find((file) => file.endsWith(".wav"));

        if (audioFile) {
            const filePath = path.join(projectPath, audioFile);

            return new Response(fs.readFileSync(filePath), {
                headers: {
                    "content-type": "audio/wav",
                    "content-disposition": `attachment; filename="${audioFile}"`,
                },
            });
        } else {
            throw error(404, "No audio file found.");
        }
    } catch (err) {
        console.error("Error reading directory:", err instanceof Error ? err.message : err);
        throw error(500, "Failed to read directory.");
    }
}
