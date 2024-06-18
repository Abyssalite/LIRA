import { json } from "@sveltejs/kit";
import { listFilesInProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request } ) {
    const { projectName } = await request.json();
    const files = listFilesInProject(projectName);
    return json(files);
}
