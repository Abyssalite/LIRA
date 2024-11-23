import path from "path";
import { init, addComment } from "$lib/errorManagerHelper";
import { json } from "@sveltejs/kit";

// Fetch all data
export async function POST({ request }: { request: Request }) {
    const { project, ID, comment } = await request.json();
    const projectPath = path.join(process.cwd(), "uploads", project, "errorComment.json");
    init(projectPath);
    addComment(projectPath, ID, comment);

    return json({ success: true });
}
