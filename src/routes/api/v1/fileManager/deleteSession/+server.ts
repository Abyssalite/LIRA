import { json } from "@sveltejs/kit";
import { deleteSession } from "$lib/fileManager";

export async function POST({ request }: { request: Request }) {
    const { projectName, sessionName } = await request.json();
    const result = deleteSession(projectName, sessionName);
    return json({ success: result });
}
