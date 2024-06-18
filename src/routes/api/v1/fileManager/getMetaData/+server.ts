import { json } from "@sveltejs/kit";
import { getProjectMetadata } from "$lib/fileManager";

export async function POST({ request } : { request: Request }) {
    const { projectName } = await request.json();
    const metadata = getProjectMetadata(projectName);
    return json(metadata);
}
