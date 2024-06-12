import type { RequestHandler } from '@sveltejs/kit';
import { promises as fs } from 'fs';
import path from 'path';
import { json } from '@sveltejs/kit';

export const GET: RequestHandler = async ({ params }) => {
    const { projectid } = params as { projectid: string };

    try {
        const projectspath = path.resolve('upload', 'projects.json');
        const projectsdata = await fs.readFile(projectspath, 'utf-8');
        const projects = JSON.parse(projectsdata);

        const project = projects.find((proj: any) => proj.id === projectid);

        if (!project) {
            return json({ error: 'Project not found' }, { status: 404 });
        }

        const projectFolder = path.resolve('upload', projectid);
        const additionalFiles = await fs.readdir(projectFolder);

        return json({ project, additionalFiles }, { status: 200 });
    } catch (error) {
        return json({ error: 'Internal Server Error' }, { status: 500 });
    }
};


