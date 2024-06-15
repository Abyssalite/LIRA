import { projects } from "./data.js";

export function load() {
    return {
        summaries: projects.map((projects) => ({
            project_name: projects.project_name,
            title: projects.title,
            description: projects.description,
            audios: projects.audios
        }))
    };
}
