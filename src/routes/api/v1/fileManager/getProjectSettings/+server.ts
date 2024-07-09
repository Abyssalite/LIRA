import type { RequestEvent } from "../$types";
import type { ProjectDetails } from "../../../../types";
import * as fs from 'fs/promises';  // Use the promises version of fs
import * as path from 'path';
import * as fm from "$lib/fileManagerBrowser";

export async function GET({ url }: RequestEvent): Promise<Response> {
    const id: string | null = url.searchParams.get("id");
    const name: string | null = url.searchParams.get("name");
    const basisPfad: string = "./uploads/";
    let projects: ProjectDetails[] = [];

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
            projects = await fm.listProjects();
            const project = projects.find((p) => p.id === id);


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

