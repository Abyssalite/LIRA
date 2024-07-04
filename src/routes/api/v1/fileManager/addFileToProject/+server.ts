import { json } from "@sveltejs/kit";
import { addFileToProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const projectName = formData.get("projectName") as string;
    const aufnahmeSession = formData.get("session") as string;
    let result;
    try {
        result = await addFileToProject(file, projectName, aufnahmeSession);
    } catch (error) {
        const errorObj: Error = error as Error;
        return json({ result: errorObj.message, status: 500 });
    }
    return json({ result, status: 200 });
}
