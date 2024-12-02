import type { RequestEvent } from "../$types";
import type { ProjectDetails } from "../../../../types";
import * as fs from "fs/promises"; // Use the promises version of fs
import * as path from "path";
// import * as fm from "$lib/fileManagerBrowser";
import { readFileSync } from "fs";
import { log } from "console";

interface ProjectsObject {
    projects: Record<string, ProjectDetails>;
}

export async function POST({ url, request }: RequestEvent): Promise<Response> {
    try {
        const id = url.searchParams.get("id");
        const name = url.searchParams.get("name");
        const basisPfad = "./uploads/";
        let settingsPfad: string;

        if (name) {
            settingsPfad = path.join(basisPfad, name, "settings.json");
             //Debug
             console.log('Current working directory:', process.cwd());
             console.log('Resolved settings path:', settingsPfad);
        } else if (id) {
            const projectName = getProjectName(id);
            settingsPfad = path.join(basisPfad, projectName, "settings.json");
             //Debug
             console.log('Current working directory:', process.cwd());
             console.log('Resolved settings path:', settingsPfad);
        } else {
            return new Response(JSON.stringify({ error: "id oder name ist erforderlich" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        const newSettings = await request.json();
        let currentSettings = {};
        try {
            await fs.access(settingsPfad);
            currentSettings = JSON.parse(await fs.readFile(settingsPfad, "utf8"));
        } catch (error) {
            console.error("Settings does not exist or no access:", error);
        }
        const updatedSettings = Object.assign(currentSettings, newSettings);

        await fs.writeFile(settingsPfad, JSON.stringify(updatedSettings, null, 2));

        return new Response(JSON.stringify(updatedSettings), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });
    } catch (error) {
        console.error("Fehler beim Verarbeiten der Anfrage:", error);
        return new Response(JSON.stringify({ error: "Fehler beim Verarbeiten der Anfrage" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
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
