import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from "../../types";

/**
 * Load the project selected from main page.
 * @param params The name and files of the project
 of the pro * @returns {ProjectDetails} The project selected
 */
export async function load({ params }: { params: { project_name: string; audio_id: string } }) {
    //: Promise<{ project: ProjectDetails; files: string }>
    let project: ProjectDetails;
    const files = params.audio_id;
    try {
        project = await fm.getProject(params.project_name);
    } catch (error) {
        console.error("Error with fetching data.");
        console.error(error);
        project = {
            name: "",
            id: "",
            files: {},
            metadata: {
                created: "",
                sprecher: "",
                beschreibung: ""
            },
            exists: false
        };
    }

    return {
        project,
        files
    };
}
