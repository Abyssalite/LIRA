//projekt-2024-b-buchfunk/buchfunk#84

import fsp from 'fs/promises';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

import { checkForFileInProjectDir, projectsJsonExists, checkForProjectDir, initLogger, log } from './fileManagerHelpers';


interface ProjectDetails {
    name: string;
    files: string[];
    id: string;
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
    initLogger();
    log(`LOGGER STARTED`);
    log(`initializing fileManager`);
    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        if (!fs.existsSync(uploadDir)) {
            await fsp.mkdir(uploadDir, { recursive: true });
        }


        const projectsFilePath = path.join(uploadDir, 'projects.json');
        if (!fs.existsSync(projectsFilePath)) {
            await fsp.writeFile(projectsFilePath, JSON.stringify({ projects: {} }));
        }

        //init logger

    } catch (error) {
        log(`An error occurred: ${error}`);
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
    log(`trying to create new project with name ${projectName}`);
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
            log(`Project "${projectName}" already exists.`);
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
        log(`Project "${projectName}" created successfully.`);

    } catch (error) {
        log(`An error occurred: ${error}`);
    }
}


/**
 * Renames a project by updating its name in the projects.json file and renaming its directory.
 * @param projectName - The current name of the project.
 * @param newName - The new name for the project.
 * @returns A Promise that resolves when the project is successfully renamed.
 */
export async function renameProject(projectName: string, newName: string) {
    log(`trying to rename project with name ${projectName} to ${newName}`);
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
            log(`Project "${projectName}" does not exist.`);
            throw new Error(`Project "${projectName}" does not exist.`);
        }
        //check if the new project name already exists
        if (projectsObject.projects.hasOwnProperty(newName)) {
            log(`Project "${newName}" already exists.`);
            throw new Error(`Project "${newName}" already exists.`);
        }

        // Since the project exists, proceed to rename it in the JSON
        projectsObject.projects[newName] = projectsObject.projects[projectName];
        projectsObject.projects[newName].name = newName;
        delete projectsObject.projects[projectName];

        // Write the updated projects object back to the file
        await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2)); // Pretty print the JSON
        log(`Project "${projectName}" renamed to "${newName}" in projects.json.`);

        // Rename the project directory
        await fsp.rename(projectDir, newProjectDir);
        log(`Project directory renamed from "${projectName}" to "${newName}".`);

    } catch (error) {
        log(`An error occurred: ${error}`);
    }
}
/**
 * Retrieves a list of projects from the projects.json file.
 * @returns {Promise<Project[]>} A promise that resolves to an array of projects.
 */
export async function listProjects() {
    log(`trying to list all projects`);
    if (!projectsJsonExists()) return;

    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        const projectsFilePath = path.join(uploadDir, 'projects.json');
        const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
        log(`successfully listed all projects`);
        return Object.values(projectsObject.projects);
    } catch (error) {
        log(`An error occurred: ${error}`);
    }
}
/**
 * Deletes a project by its name.
 * @param projectName - The name of the project to delete.
 * @returns A Promise that resolves when the project is successfully deleted.
 */
export async function deleteProject(projectName: string) {
    log(`trying to delete project with name ${projectName}`);
    if (!projectsJsonExists()) return;

    try {
        const uploadDir = path.join(process.cwd(), 'uploads');
        const projectDir = path.join(uploadDir, projectName);
        const projectsFilePath = path.join(uploadDir, 'projects.json');

        const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Check if the project exists
        if (!projectsObject.projects.hasOwnProperty(projectName)) {
            log(`Project "${projectName}" does not exist.`);
            throw new Error(`Project "${projectName}" does not exist.`);
        }

        // Since the project exists, proceed to delete it
        await fsp.rm(projectDir, { recursive: true });
        log(`Project directory "${projectName}" deleted.`);

        // Remove the project from the projects object
        delete projectsObject.projects[projectName];

        // Write the updated projects object back to the file
        await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2)); // Pretty print the JSON
        log(`Project "${projectName}" deleted from projects.json.`);

    } catch (error) {
        log(`An error occurred: ${error}`);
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
    log(`trying to add file ${file.name} to project ${projectName}`);
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);

    //check if the project exists
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }
    //check if file exists already
    if (checkForFileInProjectDir(projectName, file.name)) {
        log(`File "${file.name}" already exists in project "${projectName}".`);
        throw new Error(`File "${file.name}" already exists in project "${projectName}".`);
    }

    const arrayBuffer: ArrayBuffer = await file.arrayBuffer();
    const buffer: Buffer = Buffer.from(arrayBuffer);
    await fsp.writeFile(path.join(projectDir, file.name), buffer);
    log(`file ${file.name} added to project ${projectName}`);

    //update projects.json
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    projectsObject.projects[projectName].files.push(file.name);
    await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2));
    log(`file ${file.name} added to project ${projectName} in projects.json`);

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
    log(`trying to delete file ${fileName} from project ${projectName}`);
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);
    await fsp.rm(path.join(projectDir, fileName));
    log(`file ${fileName} deleted from project ${projectName}`);

    //update projects.json
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    projectsObject.projects[projectName].files = projectsObject.projects[projectName].files.filter((file: string) => file !== fileName);
    await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2));
    log(`file ${fileName} deleted from project ${projectName} in projects.json`);

    return;
}


/**
 * Lists all files in a project.
 * @param projectName - The name of the project.
 * @returns A promise that resolves to an array of strings representing the file names.
 * @throws An error if the project does not exist.
 */
export async function listFilesInProject(projectName: string): Promise<string[]> {
    log(`trying to list all files in project ${projectName}`);
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);

    const files = await fsp.readdir(projectDir);
    log(`successfully listed all files in project ${projectName}`);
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
    log(`trying to get project ${projectName}`);
    if (!checkForFileInProjectDir(projectName, 'projects.json')) {
        log(`projects.json does not exist.`);
        throw new Error('projects.json does not exist.');
    }
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    log(`successfully got project ${projectName}`);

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
    log(`trying to get file ${fileName} from project ${projectName}`);
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);

    if (!checkForFileInProjectDir(projectName, fileName)) {
        log(`File "${fileName}" does not exist in project "${projectName}".`);
        throw new Error(`File "${fileName}" does not exist in project "${projectName}".`);
    }

    const fileBuffer = await fsp.readFile(path.join(projectDir, fileName));
    log(`successfully got file ${fileName} from project ${projectName}`);
    return fileBuffer;
}

/**
 * Retrieves a file from a project directory based on the file ending.
 * @param projectName - The name of the project directory.
 * @param fileEnding - The desired file ending.
 * @returns A Promise that resolves to the name of the file with the specified ending, or undefined if no such file is found.
 */
export async function getFileFromProjectByEnding(projectName: string, fileEnding: string): Promise<string | undefined> {
    log(`trying to get file with ending ${fileEnding} from project ${projectName}`);
    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectDir = path.join(uploadDir, projectName);
    const files = await fsp.readdir(projectDir);
    const file = files.find((file) => file.endsWith(fileEnding));
    log(`successfully got file with ending ${fileEnding} from project ${projectName}`);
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
    log(`trying to add metadata ${key}: ${value} to project ${projectName}`);
    if (!projectsJsonExists()) {
        log(`projects.json does not exist.`);
        throw new Error('projects.json does not exist.');

    }

    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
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
            log(`Project "${projectName}" does not exist in projects.json.`);
            throw new Error(`Project "${projectName}" does not exist in projects.json.`);
        }

        // Update the metadata
        const project = projectsObject.projects[projectName];
        project.metadata[key] = value;

        // Write the updated projects object back to the file
        await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2)); // Pretty print the JSON
        log(`metadata ${key}: ${value} added to project ${projectName} in projects.json`);
    } catch (error) {
        log(`An error occurred: ${error}`);
    }
}

export async function deleteMetadataFromProject(projectName: string, key: string) {
    log(`trying to delete metadata ${key} from project ${projectName}`);
    if (!projectsJsonExists()) {
        log(`projects.json does not exist.`);
        throw new Error('projects.json does not exist.');
    }

    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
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
            log(`Project "${projectName}" does not exist in projects.json.`);
            throw new Error(`Project "${projectName}" does not exist in projects.json.`);
        }

        // Update the metadata
        const project = projectsObject.projects[projectName];
        delete project.metadata[key];

        // Write the updated projects object back to the file
        await fsp.writeFile(projectsFilePath, JSON.stringify(projectsObject, null, 2)); // Pretty print the JSON
        log(`metadata ${key} deleted from project ${projectName} in projects.json`);


    } catch (error) {
        log(`An error occurred: ${error}`);
    }

}

/**
 * Changes the metadata value for a given key in a project directory.
 * Deletes the existing metadata with the given key and adds the new metadata with the updated value.
 * @param projectDir - The path to the project directory.
 * @param key - The key of the metadata to be changed.
 * @param newVal - The new value for the metadata.
 */
export async function changeMetaDataInProject(projectDir: string, key: string, newVal: string) {
    log(`trying to change metadata ${key} to ${newVal} in project ${projectDir}`);
    await deleteMetadataFromProject(projectDir, key);
    await addMetaDataToProject(projectDir, key, newVal);

}


/**
 * Retrieves the metadata for a project.
 * @param projectName - The name of the project.
 * @returns A Promise that resolves to the metadata object for the project.
 * @throws An error if the project does not exist.
 */
export async function getProjectMetadata(projectName: string): Promise<{ [key: string]: string }> {
    log(`trying to get metadata for project ${projectName}`);
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    log(`successfully got metadata for project ${projectName}`);
    return projectsObject.projects[projectName].metadata;
}

/**
 * Retrieves the value of a specific metadata key for a project.
 * @param projectName - The name of the project.
 * @param key - The key of the metadata.
 * @returns A Promise that resolves to the value of the metadata key.
 * @throws An error if the project does not exist or if the metadata key does not exist.
 */
export async function getProjectMetadataValue(projectName: string, key: string): Promise<string> {
    log(`trying to get metadata ${key} for project ${projectName}`);
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

    if (!projectsObject.projects[projectName].metadata.hasOwnProperty(key)) {
        log(`Metadata key "${key}" does not exist for project "${projectName}".`);
        throw new Error(`Metadata key "${key}" does not exist for project "${projectName}".`);
    }
    log(`successfully got metadata ${key} for project ${projectName}`);
    return projectsObject.projects[projectName].metadata[key];
}

/**
 * Retrieves the ID of a project based on its name.
 * @param projectName - The name of the project.
 * @returns A Promise that resolves to the ID of the project.
 * @throws If the project does not exist.
 */
export async function getProjectId(projectName: string): Promise<string> {
    log(`trying to get id for project ${projectName}`);
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    const uploadDir = path.join(process.cwd(), 'uploads');
    const projectsFilePath = path.join(uploadDir, 'projects.json');
    const projectsContent = await fsp.readFile(projectsFilePath, 'utf8');
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    log(`successfully got id for project ${projectName}`);
    return projectsObject.projects[projectName].id;
}




