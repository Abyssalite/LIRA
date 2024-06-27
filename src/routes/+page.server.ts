import { error } from "@sveltejs/kit";
import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from "./types";

export async function load() {
    let project: ProjectDetails[] = [];
    try {
        project = await fm.listProjects();
    } catch (error) {
        console.error("projects.json not found.");
    }

    return {
        project
    };
}
