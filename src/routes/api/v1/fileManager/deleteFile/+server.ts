import { json } from "@sveltejs/kit";
import { deleteFileFromProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    try {
        const { projectName, fileName, aufnahmeSession } = await request.json();

        const success = deleteFileFromProject(projectName, fileName, aufnahmeSession);
        return json({ result: success, status: 200 });
    } catch (error) {
        return json({ result: error, status: 500 });
    }
}
