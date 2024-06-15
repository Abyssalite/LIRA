import { json } from '@sveltejs/kit';
import { deleteMetadataFromProject } from '$lib/fileManager';

export async function POST({ request }) {
    const { projectName, key } = await request.json();
    const result = deleteMetadataFromProject(projectName, key);
    return json({ success: result });
}
