import { json } from "@sveltejs/kit";
import { createNewProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    const { projectName } = await request.json();
    const result = createNewProject(projectName);
    return json({ success: result });
}
