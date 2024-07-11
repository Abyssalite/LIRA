import type { RequestEvent } from "../$types";
import type { ProjectDetails } from "../../../../types";
<<<<<<< HEAD
import * as fs from 'fs/promises';
import * as path from 'path';
=======
import * as fs from "fs/promises"; // Use the promises version of fs
import * as path from "path";
import * as fm from "$lib/fileManagerBrowser";
>>>>>>> 94b277c (-)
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
<<<<<<< HEAD
                    headers: { "contentType": "application/json" }
                });
            } catch (error) {
                return new Response(JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }), {
                    headers: { "contentType": "application/json" }
                });
=======
                    status: 200,
                    headers: { "Content-Type": "application/json" }
                });
            } catch (err) {
                console.error("Fehler beim Lesen oder Parsen der Datei:", err);
                return new Response(
                    JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }),
                    {
                        status: 500,
                        headers: { "Content-Type": "application/json" }
                    }
                );
>>>>>>> 94b277c (-)
            }
        }

        if (id) {
<<<<<<< HEAD
            const projectName = getProjectName(id);
            const settingsPath: string = path.join(basePath, projectName, "settings.json");
=======
            name = getProjectName(id);
            const settingsPfad: string = path.join(basisPfad, name, "settings.json");
>>>>>>> 94b277c (-)
            try {
                const data: string = await fs.readFile(settingsPath, "utf-8");
                const jsonData: ProjectDetails = JSON.parse(data);
                return new Response(JSON.stringify(jsonData), {
<<<<<<< HEAD
                    headers: { "contentType": "application/json" }
                });
            } catch (error) {
                return new Response(JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }), {
                    headers: { "contentType": "application/json" }
                });
            }
        }

        // if neither "id" nor "name" provided, throw error
        throw Error("either name or id is required");
    } catch (error) {
        return new Response("settings.json not found.", { status: 404 });
    }
=======
                    status: 200,
                    headers: { "Content-Type": "application/json" }
                });
            } catch (err) {
                console.error("Fehler beim Lesen oder Parsen der Datei:", err);
                return new Response(
                    JSON.stringify({ error: "Fehler beim Lesen oder Parsen der Datei" }),
                    {
                        status: 500,
                        headers: { "Content-Type": "application/json" }
                    }
                );
            }
        }
    } catch (error) {
        console.error("Fehler beim Verarbeiten der Anfrage:", error);
        return new Response(JSON.stringify({ error: "Fehler beim Verarbeiten der Anfrage" }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }

    return new Response(JSON.stringify({ error: "Ungültige Anfrage" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
    });
>>>>>>> 94b277c (-)
}

/**
 * Retrieves the name of a project based on its ID.
 * @param projectId - The ID of the project.
 * @returns Name of the project.
 * @throws If the project does not exist.
 */
<<<<<<< HEAD
function getProjectName(projectId: string): string {
    const projectsContent: string = readFileSync("./uploads/projects.json", "utf8");
    const projectsObject: ProjectsObject = JSON.parse(projectsContent) as ProjectsObject;
=======

function getProjectName(projectId: string): string {
    log(`Versuche, den Namen für das Projekt mit der ID "${projectId}" zu erhalten.`);

    const projectsContent = readFileSync("./uploads/projects.json", "utf8");
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
>>>>>>> 94b277c (-)

    const projectEntry: [string, ProjectDetails] | undefined = Object.entries(projectsObject.projects).find(
        ([, project]) => project.id === projectId
    );

    if (!projectEntry) {
        throw new Error(`Projekt mit der ID "${projectId}" existiert nicht.`);
    }

    const projectName: string = projectEntry[0];
    return projectName;
}
