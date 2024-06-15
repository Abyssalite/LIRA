import { json } from "@sveltejs/kit";
import { addFileToProject } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const projectName = formData.get("projectName") as string;
    const result = await addFileToProject(file, projectName);
    return json({ result });
}
