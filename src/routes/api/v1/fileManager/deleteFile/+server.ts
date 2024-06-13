import { json } from '@sveltejs/kit';
import { deleteFileFromProject } from '$lib/fileManager';

export async function POST({ request }: { request: Request }) {
    const { projectName, fileName } = await request.json();
    const result = deleteFileFromProject(projectName, fileName);
    return json({ success: result });
}
