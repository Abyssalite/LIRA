import { error } from "@sveltejs/kit";
import { projects } from "../data.js";

export function load({ params }) {
    const project = projects.find((project) => project.project_name === params.project_name);

    if (!project) throw error(404);

    return {
        project
    };
}
