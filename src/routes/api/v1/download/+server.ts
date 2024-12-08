import fs from "fs";
import path from "path";

/**
 * Handles file download requests by serving a .wav file
 * @param {Request} request - The request sent to the server
 * @returns {Response} The response containing the .wav file or an error message
 */
export const GET = async ({ url }) => {
    const filePath = path.resolve("uploads/test.wav");

    try {
        const file = fs.readFileSync(filePath);
        return new Response(file, {
            headers: {
                "Content-Type": "audio/wav",
                "Content-Disposition": 'attachment; filename="test.wav"'
            }
        });
    } catch (err) {
        return new Response("File not found", { status: 404 });
    }
};

export async function get(req, res) {
    const projectPath = path.join(__dirname, "uploads", req.params.project, req.params.session);
    try {
        const files = fs.readdirSync(projectPath);
        const audioFile = files.find(file => file.endsWith(".wav")); 
        if (audioFile) {
            res.json({ audioFile });
        } else {
            res.status(404).json({ error: "No audio file found." });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to read directory." });
    }
}