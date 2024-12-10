import type { RequestHandler } from "./$types";
import fs from "fs";
import path from "path";
import { json, error } from '@sveltejs/kit';


export async function GET({ params }: { params: { project: string; session: string } }) {
    const projectPath = path.join('uploads', params.project, params.session);
    console.log("Project Path: " + projectPath);

    try {
        const files = fs.readdirSync(projectPath);
        const audioFile = files.find(file => file.endsWith('.wav'));

        if (audioFile) {
            return json({ audioFile });
        } else {
            throw error(404, { message: 'No audio file found.' });
        }
    } catch (err) {
        console.error('Error reading directory:', err);
        throw error(500, { message: 'Failed to read directory.' });
    }
}