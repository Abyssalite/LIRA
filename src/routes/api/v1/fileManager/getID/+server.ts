import { json } from "@sveltejs/kit";
import { getProjectId } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    const { projectName } = await request.json();
    const id = getProjectId(projectName);
    return json({ id });
}
