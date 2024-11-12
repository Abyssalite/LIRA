import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from "../../../types";

/**
 * Handles GET requests to retrieve project data based on query parameters.
 *
 * @param url - The request event object provided by SvelteKit.
 * @returns A JSON response with the project data or an error message.
 */
export async function GET({ url }: RequestEvent): Promise<Response> {
    //Extract "id" and "name" query parameters from the URL
    const id: string | null = url.searchParams.get("id");
    const name: string | null = url.searchParams.get("name");
    let projects: ProjectDetails[] = [];

    try {
        projects = await fm.listProjects();
        // if "id" provided find project with matching "id", else error
        if (id) {
            const project = projects.find((p) => p.id === id);
            if (project) {
                return new Response(JSON.stringify(project), {
                    headers: { "Content-Type": "application/json" }
                });
            } else {
                return new Response("no project found", { status: 404 });
            }
        }

        // if "name" provided find project with matching "name", else error
        if (name) {
            const project = projects.find((p) => p.name === name);
            if (project) {
                return new Response(JSON.stringify(project), {
                    headers: { "Content-Type": "application/json" }
                });
            } else {
                return new Response("no project found", { status: 404 });
            }
        }

        // if neither "id", "name" provided, throw error
        const error = new Error("Error reading audio file") as Error & {
            response?: Response;
        };
        error.response = new Response("either name or id is required", { status: 400 });
        throw error;
    } catch (error) {
        console.log(error);
        return new Response("projects.json not found.", { status: 404 });
    }
}
