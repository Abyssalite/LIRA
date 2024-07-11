import type { RequestEvent } from "../$types";
import type { ProjectDetails } from "../../../../types";
import * as fs from "fs/promises"; // Use the promises version of fs
import * as path from "path";
import * as fm from "$lib/fileManagerBrowser";
import { readFileSync } from "fs";
import { log } from "console";

interface ProjectsObject {
    projects: Record<string, ProjectDetails>;
}

export async function POST({ url, request }: RequestEvent): Promise<Response> {
    try {
        const id: string | null = url.searchParams.get("id");
        const name: string | null = url.searchParams.get("name");
        const similarityThreshold: string | null = url.searchParams.get("similarityThreshold");

        if (similarityThreshold === null) {
            return new Response(JSON.stringify({ error: "similarityThreshold ist erforderlich" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        const thresholdValue = parseFloat(similarityThreshold);
        if (isNaN(thresholdValue) || thresholdValue < 0 || thresholdValue > 1) {
            return new Response(
                JSON.stringify({
                    error: "similarityThreshold muss ein Wert zwischen 0 und 1 sein"
                }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" }
                }
            );
        }

        const basisPfad: string = "./uploads/";
        let settingsPfad: string;

        if (name) {
            settingsPfad = path.join(basisPfad, name, "settings.json");
        } else if (id) {
            const projectName = getProjectName(id);
            settingsPfad = path.join(basisPfad, projectName, "settings.json");
        } else {
            return new Response(JSON.stringify({ error: "id oder name ist erforderlich" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        try {
            const data = await fs.readFile(settingsPfad, "utf-8");
            const jsonData = JSON.parse(data);

            // Ändere den Wert
            jsonData.similarityThreshold = thresholdValue;

            // Schreibe die Änderungen zurück in die Datei
            await fs.writeFile(settingsPfad, JSON.stringify(jsonData, null, 2), "utf-8");

            return new Response(
                JSON.stringify({ message: "similarityThreshold erfolgreich aktualisiert" }),
                {
                    status: 200,
                    headers: { "Content-Type": "application/json" }
                }
            );
        } catch (err) {
            console.error("Fehler beim Lesen oder Schreiben der Datei:", err);
            return new Response(
                JSON.stringify({ error: "Fehler beim Lesen oder Schreiben der Datei" }),
                {
                    status: 500,
                    headers: { "Content-Type": "application/json" }
                }
            );
        }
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
