import { json } from "@sveltejs/kit";
import { createNewProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    try {
        const { projectName } = await request.json();
        createNewProject(projectName);
        return json({ projectName });
    } catch (error) {
        return json({ error });
    }
}
