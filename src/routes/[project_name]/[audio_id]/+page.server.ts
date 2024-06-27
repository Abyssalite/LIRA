import { error } from "@sveltejs/kit";
import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from '../../../types/types';


export async function load({ params }) {
    let project: ProjectDetails 
    let audio: ProjectDetails
       
    project = await fm.getProject(params.project_name);
    audio = await fm.listFiles(params.project_name);
    
    return {
        project,
        audio
    };
}
