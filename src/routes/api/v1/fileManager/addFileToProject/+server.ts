import { json } from "@sveltejs/kit";
import { addFileToProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const projectName = formData.get("projectName") as string;
    const aufnahmeSession = formData.get("session") as string;
    console.log("fileManager server.ts addFileToProject: ", projectName, aufnahmeSession, file);
    const result = await addFileToProject(file, projectName, aufnahmeSession);
    return json({ result });
}
