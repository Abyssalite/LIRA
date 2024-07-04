import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from "../../types";

export async function load({ params }) {
    let project: ProjectDetails;
    const files = params.audio_id;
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
        project,
        files
    };
}
