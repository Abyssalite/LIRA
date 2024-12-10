import type { RequestEvent } from "../$types";
import type { ProjectDetails } from "../../../../types";
import * as fs from "fs/promises";
import * as path from "path";
import { readFileSync } from "fs";

/**
 * Interface to define the structure of the projects object.
 * @typedef ProjectsObject
 * @property projects - An object containing project details keyed by project names.
 */
interface ProjectsObject {
    projects: Record<string, ProjectDetails>;
}

/**
 * Handles GET requests to fetch project settings based on "id" or "name" query parameters.
 *
 * @param event - The request event.
 * @returns - A promise that resolves to the response object.
 */
export async function GET({ url }: RequestEvent): Promise<Response> {
    //Extract "id" and "name" query parameters from the URL
    const id: string | null = url.searchParams.get("id");
    const name: string | null = url.searchParams.get("name");
    const basePath = "./uploads/";

    try {
        // if "name" provided find project settings with matching "name", else error
        if (name) {
            const settingsPath: string = path.join(basePath, name, "settings.json");

            try {
                await fs.mkdir(path.dirname(settingsPath), { recursive: true });
                const data: string = await fs.readFile(settingsPath, "utf-8");
                const jsonData: ProjectDetails = JSON.parse(data);
                return new Response(JSON.stringify(jsonData), {
                    headers: { "content-type": "application/json" }
                });
            } catch (error) {
                console.log(error);
                return new Response(
                    JSON.stringify({ error: "Error reading or parsing the file" }),
                    {
                        headers: { "content-type": "application/json" }
                    }
                );
            }
        }

        // if "id" provided find project settings with matching "id", else error
        if (id) {
            const name: string = getProjectName(id);
            const settingsPath: string = path.join(basePath, name, "settings.json");
            try {
                await fs.mkdir(path.dirname(settingsPath), { recursive: true });
                const data: string = await fs.readFile(settingsPath, "utf-8");
                const jsonData: ProjectDetails = JSON.parse(data);
                return new Response(JSON.stringify(jsonData), {
                    headers: { "content-type": "application/json" }
                });
            } catch (error) {
                console.log(error);
                return new Response(
                    JSON.stringify({ error: "Error reading or parsing the file" }),
                    {
                        headers: { "content-type": "application/json" }
                    }
                );
            }
        }

        // if neither "id", "name" provided, throw error
        throw Error("either name or id is required");
    } catch (error) {
        console.log(error);
        return new Response(JSON.stringify({ error: "Error processing the request" }), {
            headers: { "Content-Type": "application/json" }
        });
    }
}

/**
 * Retrieves the name of a project based on its ID.
 *
 * @param projectId - The ID of the project.
 * @returns - The name of the project.
 * @throws - If the project does not exist.
 */

function getProjectName(projectId: string): string {
    const projectsContent = readFileSync("./uploads/projects.json", "utf8");
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

    const projectEntry: [string, ProjectDetails] | undefined = Object.entries(
        projectsObject.projects
    ).find(([, project]) => project.id === projectId);

    if (!projectEntry) {
        throw new Error(`Project with the ID "${projectId}" does not exist.`);
    }

    const projectName: string = projectEntry[0];
    return projectName;
}
