import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from "../types";

/**
 * Load the project selected from main page.
 * @param params The name of the project
 of the pro * @returns {ProjectDetails} The project selected
 */
export async function load({ params }) {
    let project: ProjectDetails;
    try {
        project = await fm.getProject(params.project_name);
    } catch (error) {
        return {
            status: 500,
            // error: new Error("Error with fetching dara.")
        };
    }

    return {
        project
    };
}
