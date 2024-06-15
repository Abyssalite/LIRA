import { json } from '@sveltejs/kit';
import { getProject } from '$lib/fileManager';

export async function POST({ request }: { request: Request } ) {
    const{ projectName }  = await request.json();
    const project = getProject(projectName);
    return json(project);
}
