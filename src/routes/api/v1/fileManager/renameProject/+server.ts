import { json } from '@sveltejs/kit';
import { renameProject } from '$lib/fileManager';

export async function POST({ request }: { request: Request }) {
    const { projectName, newName } = await request.json();
    const result = renameProject(projectName, newName);
    return json({ success: result });
}
