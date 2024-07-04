import { json } from "@sveltejs/kit";
import { deleteProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    try {
        const { projectName } = await request.json();
        const success = deleteProject(projectName);
        return json({ result: success, status: 200 });
    } catch (error) {

        return json({ result: error, status: 500 });
    }
}
