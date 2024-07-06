import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from "./types";

/**
 * Load a list of projects from filemanager.
 * @returns {ProjectDetails} The project list received
 */
export async function load() {
    let projects: ProjectDetails[] = [];
    try {
        projects = await fm.listProjects();
    } catch (error) {
        console.error("projects.json not found.", error);
    }

    return {
        projects
    };
}
