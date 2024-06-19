import { json } from "@sveltejs/kit";
import { listProjects } from "$lib/fileManager";

export function GET() {
    const result = listProjects();
    return json(result);
}
