import { json } from "@sveltejs/kit";
import { checkForFileInProjectDir } from "$lib/fileManagerHelpers";

export async function POST({ request }) {
    const { projectName, session, fileName } = await request.json();
    const result = checkForFileInProjectDir(projectName, session, fileName);
    console.log(fileName, result);

    return json({ success: result });
}
