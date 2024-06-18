import { json } from "@sveltejs/kit";
import { getFilesFromProjectByEnding } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    const { projectName, fileEnding } = await request.json();
    const files = getFilesFromProjectByEnding(projectName, fileEnding);
    return json(files);
}
