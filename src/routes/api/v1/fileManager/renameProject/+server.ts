import { json } from "@sveltejs/kit";
import { renameProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {

    try {
        const { projectName, newName } = await request.json();
        const success = renameProject(projectName, newName);
        return json({ result: success, status: 200 });
    } catch (error) {
        return json({ result: error, status: 500 });
    }
   
}
