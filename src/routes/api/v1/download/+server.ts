import fs from "fs";
import path from "path";
import { error } from "@sveltejs/kit";

export async function GET({ url }: { url: URL }) {
    const project = url.searchParams.get("project");
    const session = url.searchParams.get("session");

    if (!project || !session) {
        throw error(400, { message: "Project or session is missing." });
    }

    const projectPath = path.join("uploads", project, session);

    try {
        const files = fs.readdirSync(projectPath);
        const audioFile = files.find((file) => file.endsWith(".wav"));

        if (audioFile) {
            const filePath = path.join(projectPath, audioFile);

            return new Response(fs.readFileSync(filePath), {
                headers: {
                    "Content-Type": "audio/wav",
                    "Content-Disposition": `attachment; filename="${audioFile}"`,
                },
            });
        } else {
            throw error(404, { message: "No audio file found." });
        }
    } catch (err) {
        console.error("Error reading directory:", err);
        throw error(500, { message: "Failed to read directory." });
    }
}
