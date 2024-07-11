import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from "../types";

/**
 * Load the project selected from main page.
 * @param params The name of the project
 of the pro * @returns {ProjectDetails} The project selected
 */
 export async function load({
    params
}: {
    params: { project_name: string; audio_id: string };
}): Promise<{ project: ProjectDetails; }> {
    let project: ProjectDetails;
    try {
        project = await fm.getProject(params.project_name);
    } catch (error) {
        console.error("Error with fetching data.");
        project = {
            name: "",
            id: "",
            files: {},
            metadata: {
                created: "",
                sprecher: "",
                beschreibung: ""
            }
        };
    }

    return {
        project
    };
}
