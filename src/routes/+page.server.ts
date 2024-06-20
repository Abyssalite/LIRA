import { projects } from "./data.js";

export function load() {
    return {
        summaries: projects.map((projects) => ({
            projectName: projects.projectName,
            title: projects.title,
            description: projects.description,
            audios: projects.audios
        }))
    };
}
