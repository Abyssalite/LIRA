import type { RequestEvent } from "../$types";
import type { ProjectDetails } from "../../../../types";
import * as fs from 'fs/promises';
import * as path from 'path';
import { readFileSync } from "fs";
import { error as svelteKitError } from "@sveltejs/kit";

interface ProjectsObject {
    projects: Record<string, ProjectDetails>;
}

export async function GET({ url }: RequestEvent): Promise<Response> {
    const id: string | null = url.searchParams.get("id");
    const name: string | null = url.searchParams.get("name");
    const basePath: string = "./uploads/";

    try {
        if (name) {
            const settingsPath: string = path.join(basePath, name, "settings.json");

            try {
                const data: string = await fs.readFile(settingsPath, "utf-8");
                const jsonData: ProjectDetails = JSON.parse(data);
                return new Response(JSON.stringify(jsonData), {
                    headers: { "contentType": "application/json" }
                });
            } catch (error) {
                return new Response(JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }), {
                    status: 404,
                    headers: { "contentType": "application/json" }
                });
            }
        }

        if (id) {
            const projectName = getProjectName(id);
            const settingsPath: string = path.join(basePath, projectName, "settings.json");
            try {
                const data: string = await fs.readFile(settingsPath, "utf-8");
                const jsonData: ProjectDetails = JSON.parse(data);
                return new Response(JSON.stringify(jsonData), {
                    headers: { "contentType": "application/json" }
                });
            } catch (error) {
                return new Response(JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }), {
                    status: 404,
                    headers: { "contentType": "application/json" }
                });
            }
        }

        // if neither "id" nor "name" provided, throw error
        throw svelteKitError(400, "either name or id is required");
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
    const projectsContent: string = readFileSync("./uploads/projects.json", "utf8");
    const projectsObject: ProjectsObject = JSON.parse(projectsContent) as ProjectsObject;

    const projectEntry: [string, ProjectDetails] | undefined = Object.entries(projectsObject.projects).find(
        ([, project]) => project.id === projectId
    );

    if (!projectEntry) {
        throw new Error(`Projekt mit der ID "${projectId}" existiert nicht.`);
    }

    const projectName: string = projectEntry[0];
    return projectName;
}
