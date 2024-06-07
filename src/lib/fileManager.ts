import fsp from 'fs/promises';

import fs from 'fs';
import path from 'path';
interface ProjectDetails {
    name: string;
    files: string[];
    metadata: {
        created: string;
    };
}

interface ProjectsObject {
    projects: {
        [projectId: string]: ProjectDetails;
    };
}

/**
 * Inits the fileManager by creating the uploads directory and the projects.json file if they do not exist.
 */
export async function init() {
    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        await fsp.mkdir(uploadDir, { recursive: true });

        const projectsFilePath = path.join(uploadDir, 'projects.json');
        if (!fs.existsSync(projectsFilePath)) {
            fs.writeFileSync(projectsFilePath, JSON.stringify({ projects: {} }));
        }
    } catch (error) {
        console.error('An error occurred:', error);
    }
}

/**
 * Creates a new project with the given project name.
 * 
 * @param projectName - The name of the project to create.
 * @returns A Promise that resolves when the project is created successfully.
 * @throws If the project already exists or an error occurs during the creation process.
 */
export async function createNewProject(projectName: string) {
    if (!projectsJsonExists()) return;
    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        const projectDir = path.join(uploadDir, projectName);

        // Read the projects.json file to check if the project already exists
        const projectsFilePath = path.join(uploadDir, 'projects.json');
        const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
        const projectsObject = JSON.parse(projectsContent);

        // Check if the project already exists
        if (projectsObject.projects.hasOwnProperty(projectName)) {
            throw new Error(`Project "${projectName}" already exists.`);
        }

        // Since the project does not exist, proceed to create it
        await fsp.mkdir(projectDir, { recursive: true });

        projectsObject.projects[projectName] = {
            name: projectName,
            files: [],
            metadata: {
                created: new Date().toISOString(),
            }
        };

        // Write the updated projects object back to the file
        await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2)); // Pretty print the JSON

    } catch (error) {
        console.error('An error occurred:', error);
    }
}


/**
 * Renames a project by updating its name in the projects.json file and renaming its directory.
 * @param projectName - The current name of the project.
 * @param newName - The new name for the project.
 * @returns A Promise that resolves when the project is successfully renamed.
 */
export async function renameProject(projectName: string, newName: string) {
    if (!projectsJsonExists()) return;
    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        const projectDir = path.join(uploadDir, projectName);
        const newProjectDir = path.join(uploadDir, newName);

        // Read the projects.json file to check if the project already exists
        const projectsFilePath = path.join(uploadDir, 'projects.json');
        const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
        const projectsObject = JSON.parse(projectsContent);

        // Check if the project already exists
        if (!projectsObject.projects.hasOwnProperty(projectName)) {
            throw new Error(`Project "${projectName}" does not exist.`);
        }
        //check if the new project name already exists
        if (projectsObject.projects.hasOwnProperty(newName)) {
            throw new Error(`Project "${newName}" already exists.`);
        }

        // Since the project exists, proceed to rename it in the JSON
        projectsObject.projects[newName] = projectsObject.projects[projectName];
        projectsObject.projects[newName].name = newName;
        delete projectsObject.projects[projectName];

        // Write the updated projects object back to the file
        await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2)); // Pretty print the JSON

        // Rename the project directory
        await fsp.rename(projectDir, newProjectDir);

    } catch (error) {
        console.error('An error occurred:', error);
    }
}
/**
 * Retrieves a list of projects from the projects.json file.
 * @returns {Promise<Project[]>} A promise that resolves to an array of projects.
 */
export async function listProjects() {
    if (!projectsJsonExists()) return;

    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        const projectsFilePath = path.join(uploadDir, 'projects.json');
        const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        return Object.values(projectsObject.projects);
    } catch (error) {
        console.error('An error occurred:', error);
    }
}

/**
 * Deletes a project by its name.
 * @param projectName - The name of the project to delete.
 * @returns A Promise that resolves when the project is successfully deleted.
 */
export async function deleteProject(projectName: string) {
    if (!projectsJsonExists()) return;

    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        const projectDir = path.join(uploadDir, projectName);
        const projectsFilePath = path.join(uploadDir, 'projects.json');

        const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Check if the project exists
        if (!projectsObject.projects.hasOwnProperty(projectName)) {
            throw new Error(`Project "${projectName}" does not exist.`);
        }

        // Since the project exists, proceed to delete it
        await fsp.rm(projectDir, { recursive: true });

        // Remove the project from the projects object
        delete projectsObject.projects[projectName];

        // Write the updated projects object back to the file
        await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2)); // Pretty print the JSON

    } catch (error) {
        console.error('An error occurred:', error);
    }
}






function projectsJsonExists() {

    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    try {
        fs.existsSync(projectsFilePath);
        return true;
    }
    catch (error) {
        return false;
    }
}









