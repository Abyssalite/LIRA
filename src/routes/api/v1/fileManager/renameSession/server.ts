import { json } from "@sveltejs/kit";
import { renameSession } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    const { projectName, sessionName,  newName } = await request.json();
    const result = renameSession(projectName, sessionName, newName);
    return json({ success: result });
}
