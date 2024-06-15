import { json } from '@sveltejs/kit';
import { deleteProject } from '$lib/fileManager';

export async function POST({ request }: { request: Request }) {
    const { projectName } = await request.json();
    const result = deleteProject(projectName);
    return json({ success: result });
}
