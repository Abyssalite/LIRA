import type { RequestHandler } from '@sveltejs/kit';
import { promises as fs } from 'fs';
import path from 'path';
import { json } from '@sveltejs/kit';

interface Project {
    name: string;
    id: string;
    files: string[];
    metadata?: {
        created: string;
    };
}

export const GET: RequestHandler = async ({ params }) => {
    const { projectid } = params as { projectid: string };

    try {
        let projectspath: string = path.resolve("src","upload", "projects.json");
        console.log(`Reading projects from: ${projectspath}`);
        let projectsdata: string  = await fs.readFile(projectspath, 'utf-8');
        let projects: Project[] = JSON.parse(projectsdata);

        const project = Object.values(projects).find((proj) => proj.id === projectid);

        if (!project) {
            return json({ error: 'Project not found' }, { status: 404 });
        }

        let projectfolder: string = path.resolve("src","upload", project.name);

        return json({ project, projectfolder}, { status: 200 });
    } catch (error) {
        return json({ error: 'Internal Server Error' }, { status: 500 });
    }
};


