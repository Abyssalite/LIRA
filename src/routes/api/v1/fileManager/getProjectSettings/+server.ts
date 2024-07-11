import type { RequestEvent } from "../$types";
import type { ProjectDetails } from "../../../../types";
import * as fs from 'fs/promises';
import * as path from 'path';
import { readFileSync } from "fs";
import { log } from "console";
import { error } from "@sveltejs/kit";

interface ProjectsObject {
    projects: Record<string, ProjectDetails>;
}

export async function GET({ url }: RequestEvent): Promise<Response> {
    let id: string | null = url.searchParams.get("id");
    let name: string | null = url.searchParams.get("name");
    let basisPfad: string = "./uploads/";

    try {
        if (name) {
            let settingsPfad: string = path.join(basisPfad, name, "settings.json");

            try {
                let data: string = await fs.readFile(settingsPfad, "utf-8");
                let jsonData : ProjectDetails = JSON.parse(data);
                return new Response(JSON.stringify(jsonData), {
                    headers: { "Content-Type": "application/json" }
                });
            } catch (error) {
                console.error("Fehler beim Lesen oder Parsen der Datei:", error);
                return new Response(JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }), {
                    status: 500,
                    headers: { "Content-Type": "application/json" }
                });
            }
        }

        if (id) {
            name= getProjectName(id);
            let settingsPfad: string = path.join(basisPfad, name, "settings.json");
            try {
                let data : string = await fs.readFile(settingsPfad, "utf-8");
                let jsonData : ProjectDetails= JSON.parse(data);
                return new Response(JSON.stringify(jsonData), {
                    headers: { "Content-Type": "application/json" }
                });
            } catch (error) {
                console.error("Fehler beim Lesen oder Parsen der Datei:", error);
                return new Response(JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }), {
                    status: 500,
                    headers: { "Content-Type": "application/json" }
                });
            }


        }

        // if neither "id", "name" provided, throw error
        throw error(400, "either name or id is required");
    } catch (error) {
        return new Response("settings.json not found.", { status: 404 });
    }
}


/**
 * Retrieves the name of a project based on its ID.
 * @param projectId - The ID of the project.
 * @returns Name of the project.
 * @throws If the project does not exist.
 */
 
function getProjectName(projectId: string): string {
    log(`Versuche, den Namen für das Projekt mit der ID "${projectId}" zu erhalten.`);
    
    let projectsContent : string = readFileSync("./uploads/projects.json", "utf8");
    let projectsObject: ProjectsObject = JSON.parse(projectsContent) as ProjectsObject;

    let projectEntry : [string, ProjectDetails] | undefined = Object.entries(projectsObject.projects).find(
        ([, project]) => project.id === projectId
    );

    if (!projectEntry) {
        log(`Projekt mit der ID "${projectId}" existiert nicht.`);
        throw new Error(`Projekt mit der ID "${projectId}" existiert nicht.`);
    }

    const projectName = projectEntry[0];
    log(`Erfolgreich den Namen für das Projekt mit der ID "${projectId}" erhalten: ${projectName}`);
    return projectName;
}
