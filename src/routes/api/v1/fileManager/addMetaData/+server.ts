import { json } from '@sveltejs/kit';
import { addMetaDataToProject } from '$lib/fileManager';

export async function POST({ request }) {
    const { projectName, key, value } = await request.json();
    const result = addMetaDataToProject(projectName, key, value);
    return json({ success: result });
}
