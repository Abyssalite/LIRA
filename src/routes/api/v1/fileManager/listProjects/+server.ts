import { json } from '@sveltejs/kit';
import { listProjects } from '$lib/fileManager';

export async function GET() {
    const result = listProjects();
    return json(result);
}
