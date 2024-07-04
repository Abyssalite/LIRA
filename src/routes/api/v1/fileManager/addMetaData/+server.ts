import { json } from "@sveltejs/kit";
import { addMetaDataToProject } from "$lib/fileManager";

export async function POST({ request } : { request: Request }) {
    try {
        const { projectName, key, value } = await request.json();
        const success = addMetaDataToProject(projectName, key, value);
        return json({ result: success, status: 200 });
    } catch (error) {
        return json({ result: error, status: 500 });
    }
}
