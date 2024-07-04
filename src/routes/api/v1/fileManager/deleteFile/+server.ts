import { json } from "@sveltejs/kit";
import { deleteFileFromProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    const { projectName, fileName, aufnahmeSession } = await request.json();
    try {
        const result = deleteFileFromProject(projectName, fileName, aufnahmeSession);
        return json({ success: result, status: 200 });
    } catch (error) {
        return json({ result: error, status: 500 });
    }
}
