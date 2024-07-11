import type { RequestEvent } from "../$types";
import type { ProjectDetails } from "../../../../types";
import * as fs from 'fs/promises';  // Use the promises version of fs
import * as path from 'path';
import * as fm from "$lib/fileManagerBrowser";
import { readFileSync } from "fs";
import { log } from "console";

interface ProjectsObject {
    projects: Record<string, ProjectDetails>;
}

export async function GET({ url }: RequestEvent): Promise<Response> {
    const id: string | null = url.searchParams.get("id");
    let name: string | null = url.searchParams.get("name");
    const basisPfad: string = "./uploads/";

    try {
        if (name) {
            const settingsPfad: string = path.join(basisPfad, name, "settings.json");

            try {
                const data = await fs.readFile(settingsPfad, "utf-8");
                const jsonData = JSON.parse(data);
                return new Response(JSON.stringify(jsonData), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            } catch (err) {
                console.error("Fehler beim Lesen oder Parsen der Datei:", err);
                return new Response(JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }), {
                    status: 500,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
        }

        if (id) {
            name= getProjectName(id);
            const settingsPfad: string = path.join(basisPfad, name, "settings.json");
            try {
                const data = await fs.readFile(settingsPfad, "utf-8");
                const jsonData = JSON.parse(data);
                return new Response(JSON.stringify(jsonData), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            } catch (err) {
                console.error("Fehler beim Lesen oder Parsen der Datei:", err);
                return new Response(JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }), {
                    status: 500,
                    headers: { 'Content-Type': 'application/json' }
                });
            }


        }

    } catch (error) {
        console.error('Fehler beim Verarbeiten der Anfrage:', error);
        return new Response(JSON.stringify({ error: "Fehler beim Verarbeiten der Anfrage" }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    return new Response(JSON.stringify({ error: "Ungültige Anfrage" }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
    });
}


/**
 * Retrieves the name of a project based on its ID.
 * @param projectId - The ID of the project.
 * @returns Name of the project.
 * @throws If the project does not exist.
 */
 
function getProjectName(projectId: string): string {
    log(`Versuche, den Namen für das Projekt mit der ID "${projectId}" zu erhalten.`);
    
    const projectsContent = readFileSync("./uploads/projects.json", "utf8");
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

    const projectEntry = Object.entries(projectsObject.projects).find(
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
