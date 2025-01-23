import { json } from "@sveltejs/kit";
import { checkForFileInProjectDir } from "$lib/fileManagerHelpers";

export async function POST({ request }) {
    const { projectName, session, filename } = await request.json();
    const result = checkForFileInProjectDir(projectName, session, filename);
    return json({ success: result });
}
