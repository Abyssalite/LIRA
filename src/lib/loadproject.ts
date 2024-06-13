import { promises as fs } from "fs";
import path from "path";

export interface Project {
    name: string;
    id: string;
    files: string[];
    metadata?: {
        created: string;
        [key: string]: any;
    };
}

export interface ProjectDetails {
    projectfolder: string;
    metadata: string[];
    error: string | null;
}

export async function getProjectDetails(projectid: string): Promise<ProjectDetails> {
    try {

        let projectspath: string = path.resolve("src", "upload", "projects.json");
        console.log(`Reading projects from: ${projectspath}`);
        

        let projectsdata: string = await fs.readFile(projectspath, "utf-8");
        

        let projects: { [key: string]: Project } = JSON.parse(projectsdata).projects;


        let project = Object.values(projects).find((proj) => proj.id == projectid);

        if (!project) {
            return { projectfolder: "", metadata: [], error: "Project not found" };
        }


        let projectfolder: string = path.resolve("src", "upload", project.name);


        let metadata: string[] = project.metadata
            ? Object.entries(project.metadata).map(([key, value]) => `${key}: ${value}`)
            : [];

        return { projectfolder, metadata, error: null };
    } catch (err) {
        console.error("Error: ${(err as Error).message}");
        return { projectfolder: "", metadata: [], error: "Internal Server Error" };
    }
}