import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from '../../types/types';

export async function load({ params }) {
    let project: ProjectDetails;
    project = await fm.getProject(params.project_name);

    return {
        project
    };
}
