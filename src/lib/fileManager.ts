//projekt-2024-b-buchfunk/buchfunk#84

import fsp from 'fs/promises';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

import { checkForFileInProjectDir, projectsJsonExists, checkForProjectDir } from './fileManagerHelpers';


interface ProjectDetails {
    name: string;
    files: string[];
    metadata: {
        created: string;
        [key: string]: string;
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
        if (!fs.existsSync(uploadDir)) {
            await fsp.mkdir(uploadDir, { recursive: true });
        }

        const projectsFilePath = path.join(uploadDir, 'projects.json');
        if (!fs.existsSync(projectsFilePath)) {
            await fsp.writeFile(projectsFilePath, JSON.stringify({ projects: {} }));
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
            id: uuidv4(),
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


/**
 * Adds a file to a project.
 * 
 * @param file - The file to be added.
 * @param projectName - The name of the project.
 * @returns A promise that resolves when the file has been added to the project.
 */
export async function addFileToProject(file: File, projectName: string): Promise<void> {

    //save file in project folder
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);
    await fsp.mkdir(projectDir, { recursive: true });

    const arrayBuffer: ArrayBuffer = await file.arrayBuffer();
    const buffer: Buffer = Buffer.from(arrayBuffer);
    await fsp.writeFile(path.join(projectDir, file.name), buffer);

    //update projects.json
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    projectsObject.projects[projectName].files.push(file.name);
    await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2));

    return;
}

/**
 * Deletes a file from a project.
 * 
 * @param projectName - The name of the project.
 * @param fileName - The name of the file to be deleted.
 * @returns A promise that resolves when the file is successfully deleted.
 */
export async function deleteFileFromProject(projectName: string, fileName: string): Promise<void> {
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);
    await fsp.rm(path.join(projectDir, fileName));

    //update projects.json
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    projectsObject.projects[projectName].files = projectsObject.projects[projectName].files.filter((file: string) => file !== fileName);
    await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2));

    return;
}


/**
 * Lists all files in a project.
 * @param projectName - The name of the project.
 * @returns A promise that resolves to an array of strings representing the file names.
 * @throws An error if the project does not exist.
 */
export async function listFilesInProject(projectName: string): Promise<string[]> {
    if (!checkForProjectDir(projectName)) {
        throw new Error(`Project "${projectName}" does not exist.`);
    }
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);

    const files = await fsp.readdir(projectDir);
    return files;
}

/**
 * Retrieves the details of a project by its name.
 *
 * @param projectName - The name of the project to retrieve.
 * @returns A Promise that resolves to the ProjectDetails object.
 * @throws An error if the projects.json file does not exist.
 */
export async function getProject(projectName: string): Promise<ProjectDetails> {
    if (!checkForFileInProjectDir(projectName, 'projects.json')) {
        throw new Error('projects.json does not exist.');
    }
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

    return projectsObject.projects[projectName];
}

/**
 * Retrieves the content of a file from a specific project.
 * @param projectName - The name of the project.
 * @param fileName - The name of the file to retrieve.
 * @returns A Promise that resolves to a Buffer containing the file content.
 * @throws An error if the file does not exist in the project.
 */
export async function getProjectFile(projectName: string, fileName: string): Promise<Buffer> {
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);

    if (!checkForFileInProjectDir(projectName, fileName)) {
        throw new Error(`File "${fileName}" does not exist in project "${projectName}".`);
    }

    const fileBuffer = await fsp.readFile(path.join(projectDir, fileName));
    return fileBuffer;
}

/**
 * Retrieves a file from a project directory based on the file ending.
 * @param projectName - The name of the project directory.
 * @param fileEnding - The desired file ending.
 * @returns A Promise that resolves to the name of the file with the specified ending, or undefined if no such file is found.
 */
export async function getFileFromProjectByEnding(projectName: string, fileEnding: string): Promise<string | undefined> {
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);
    const files = await fsp.readdir(projectDir);
    const file = files.find((file) => file.endsWith(fileEnding));
    return file;
}

/**
 * Adds metadata to a project in the projects.json file.
 * @param projectName - The name of the project.
 * @param key - The key of the metadata.
 * @param value - The value of the metadata.
 * @throws {Error} If projects.json does not exist or if the project does not exist.
 */
export async function addMetaDataToProject(projectName: string, key: string, value: string) {
    if (!projectsJsonExists()) {
        throw new Error('projects.json does not exist.');
    }

    if (!checkForProjectDir(projectName)) {
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        const projectsFilePath = path.join(uploadDir, 'projects.json');

        // Read the projects.json file
        const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Ensure the project exists in projects.json
        if (!projectsObject.projects.hasOwnProperty(projectName)) {
            throw new Error(`Project "${projectName}" does not exist in projects.json.`);
        }

        // Update the metadata
        const project = projectsObject.projects[projectName];
        project.metadata[key] = value;

        // Write the updated projects object back to the file
        await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2)); // Pretty print the JSON

    } catch (error) {
        console.error('An error occurred:', error);
    }
}

export async function deleteMetadataFromProject(projectName: string, key: string) {
    if (!projectsJsonExists()) {
        throw new Error('projects.json does not exist.');
    }

    if (!checkForProjectDir(projectName)) {
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        const projectsFilePath = path.join(uploadDir, 'projects.json');

        // Read the projects.json file
        const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Ensure the project exists in projects.json
        if (!projectsObject.projects.hasOwnProperty(projectName)) {
            throw new Error(`Project "${projectName}" does not exist in projects.json.`);
        }

        // Update the metadata
        const project = projectsObject.projects[projectName];
        delete project.metadata[key];

        // Write the updated projects object back to the file
        await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2)); // Pretty print the JSON

    } catch (error) {
        console.error('An error occurred:', error);
    }

}

/**
 * Changes the metadata value for a given key in a project directory.
 * Deletes the existing metadata with the given key and adds the new metadata with the updated value.
 * @param projectDir - The path to the project directory.
 * @param key - The key of the metadata to be changed.
 * @param newVal - The new value for the metadata.
 */
export async function changeMetaDataInProject(projectDir: string, key: string,  newVal: string){
    await deleteMetadataFromProject(projectDir, key);
    await addMetaDataToProject(projectDir, key, newVal);
    
}

