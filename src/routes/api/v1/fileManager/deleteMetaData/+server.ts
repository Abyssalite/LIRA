import { json } from "@sveltejs/kit";
import { deleteMetadataFromProject } from "$lib/fileManager";

export async function POST({ request } : { request: Request }) {
    const { projectName, key } = await request.json();
    const result = deleteMetadataFromProject(projectName, key);
    return json({ success: result });
}
