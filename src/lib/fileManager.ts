//projekt-2024-b-buchfunk/buchfunk#84
import {
    existsSync,
    mkdirSync,
    readFileSync,
    writeFileSync,
    rmSync,
    renameSync,
    readdirSync
} from "fs";
import path, { join } from "path";
import { v4 as uuidv4 } from "uuid";

import {
    checkForFileInProjectDir,
    projectsJsonExists,
    checkForProjectDir,
    initLogger,
    log
} from "$lib/fileManagerHelpers";

interface ProjectDetails {
    name: string;
    files: Record<string, string[]>;
    id: string;
    metadata: {
        created: string;
        [key: string]: string;
    };
}

interface ProjectsObject {
    projects: Record<string, ProjectDetails>;
}
const uploadDir = path.join(process.cwd(), "uploads");
const projectsFilePath = path.join(uploadDir, "projects.json");
/**
 * Inits the fileManager by creating the uploads directory and
 * the projects.json file if they do not exist.
 *  Only has to be called once at the start of the application.
 *
 */
export function init(): boolean {
    initLogger();
    log(`LOGGER STARTED`);
    log(`initializing fileManager`);
    try {
        if (!existsSync(uploadDir)) {
            mkdirSync(uploadDir, { recursive: true });
        }

        if (!existsSync(projectsFilePath)) {
            writeFileSync(projectsFilePath, JSON.stringify({ projects: {} }));
        }

        return true;
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        throw new Error("Failed to initialize fileManager: " + String(error));
    }
}

/**
 * Creates a new project with the given project name. D
 * Duplicate Names will be suffixed with a (number).
 *
 * @param projectName - The name of the project to create.
 * @returns boolean to indicate if the project was created successfully.
 * @throws If an error occurs during the creation process.
 */
export function createNewProject(projectName: string): boolean {
    log(`trying to create new project with name ${projectName}`);
    if (!projectsJsonExists()) init();
    try {
        let projectDir = path.join(uploadDir, projectName);

        // Read the projects.json file to check if the project already exists

        const projectsContent = readFileSync(projectsFilePath, "utf8");
        const projectsObject: ProjectsObject = JSON.parse(
            projectsContent
        ) as unknown as ProjectsObject;

        //Check if the project already exists
        if (Object.prototype.hasOwnProperty.call(projectsObject.projects, projectName)) {
            log(`Project "${projectName}" already exists.`);
            // throw new Error(`Project "${projectName}" already exists.`);
            const match = /\((\d+)\)$/.exec(projectDir);
            let iterationNumber = match ? match[1] : "0";
            iterationNumber = String(Number(iterationNumber) + 1);
            let newProjectName = `${projectName} (${iterationNumber})`;
            //check if the new project name already exists
            while (Object.prototype.hasOwnProperty.call(projectsObject.projects, newProjectName)) {
                const match = /\((\d+)\)$/.exec(newProjectName);
                iterationNumber = match ? match[1] : "0";
                iterationNumber = String(Number(iterationNumber) + 1);
                newProjectName = `${projectName} (${iterationNumber})`;
            }

            log(`Project "${projectName}" already exists. Renaming to "${newProjectName}".`);
            projectName = newProjectName;
            projectDir = path.join(uploadDir, newProjectName);
        }

        // Since the project folder does not exist, proceed to create it
        mkdirSync(projectDir, { recursive: true });

        projectsObject.projects[projectName] = {
            name: projectName,
            id: uuidv4(),
            files: {},
            metadata: {
                created: new Date().toISOString()
            }
        };

        // Write the updated projects object back to the file
        writeFileSync(projectsFilePath, JSON.stringify(projectsObject, null, 2));
        log(`Project "${projectName}" created successfully.`);

        // Set the standard Settings for the project
        const settingsJsonContent = {
            similarityThreshold: 0.6,
            silenceThreshold: 1000,
            silenceLengthThreshold: 3
        };

        // Creats a settings.json in the Project Folder
        const settingsJsonFilePath: string = join(projectDir, "settings.json");
        writeFileSync(settingsJsonFilePath, JSON.stringify(settingsJsonContent, null, 2));

        projectsObject.projects[projectName] = {
            name: projectName,
            id: uuidv4(),
            files: {},
            metadata: {
                created: new Date().toISOString()
            }
        };

        return true;
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        throw new Error(`Failed to create project: ${(error as Error).message}`);
    }
}

/**
 * Renames a project by updating its name in the
 *  projects.json file and renaming its directory.
 * @param projectName - The current name of the project.
 * @param newName - The new name for the project.
 * @returns boolean to indicate if the project was renamed successfully.
 */
export function renameProject(projectName: string, newName: string): boolean {
    log(`trying to rename project with name ${projectName} to ${newName}`);
    if (!projectsJsonExists()) return false;
    try {
        const projectDir = path.join(uploadDir, projectName);
        const newProjectDir = path.join(uploadDir, newName);

        // Read the projects.json file to check if the project already exists

        const projectsContent = readFileSync(projectsFilePath, "utf8");
        const projectsObject: ProjectsObject = JSON.parse(
            projectsContent
        ) as unknown as ProjectsObject;

        // Check if the project already exists
        if (!Object.prototype.hasOwnProperty.call(projectsObject.projects, projectName)) {
            log(`Project "${projectName}" does not exist.`);
            throw new Error(`Project "${projectName}" does not exist.`);
        }
        //check if the new project name already exists
        if (Object.prototype.hasOwnProperty.call(projectsObject.projects, newName)) {
            log(`Project "${newName}" already exists.`);
            throw new Error(`Project "${newName}" already exists.`);
        }

        // Since the project exists, proceed to rename it in the JSON
        projectsObject.projects[newName] = projectsObject.projects[projectName];
        projectsObject.projects[newName].name = newName;
        delete projectsObject.projects[projectName];

        // Write the updated projects object back to the file
        writeFileSync(projectsFilePath, JSON.stringify(projectsObject, null, 2));
        log(`Project "${projectName}" renamed to "${newName}" in projects.json.`);

        // Rename the project directory
        renameSync(projectDir, newProjectDir);
        log(`Project directory renamed from "${projectName}" to "${newName}".`);
        return true;
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        return false;
    }
}
/**
 * Retrieves a list of projects from the projects.json file.
 * @returns An array of ProjectsObject objects.
 */
export function listProjects(): ProjectsObject[] | undefined {
    log("trying to list all projects");
    if (!projectsJsonExists()) return undefined;

    try {
        const projectsContent: string = readFileSync(projectsFilePath, "utf8");
        const projectsObject = JSON.parse(projectsContent);
        log("successfully listed all projects");
        return Object.values(projectsObject.projects);
    } catch (error: unknown) {
        log(`An error occurred: ${String(error)}`);
        return undefined;
    }
}
/**
 * Deletes a project by its name.
 * @param projectName - The name of the project to delete.
 * @returns boolean to indicate if the project was deleted successfully.
 */
export function deleteProject(projectName: string): boolean {
    log(`trying to delete project with name ${projectName}`);
    if (!projectsJsonExists()) return false;

    try {
        const projectDir = path.join(uploadDir, projectName);

        const projectsContent = readFileSync(projectsFilePath, "utf8");
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Check if the project exists
        if (!Object.prototype.hasOwnProperty.call(projectsObject.projects, projectName)) {
            log(`Project "${projectName}" does not exist.`);
            throw new Error(`Project "${projectName}" does not exist.`);
        }

        // Since the project exists, proceed to delete it
        rmSync(projectDir, { recursive: true });
        log(`Project directory "${projectName}" deleted.`);

        // Remove the project from the projects object
        delete projectsObject.projects[projectName];

        // Write the updated projects object back to the file
        writeFileSync(projectsFilePath, JSON.stringify(projectsObject, null, 2));
        log(`Project "${projectName}" deleted from projects.json.`);
        return true;
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        return false;
    }
}

/**
 * Adds a file to a project. Use await.
 *
 * @param file - The file to be added.
 * @param projectName - The name of the project.
 * @returns A promise that resolves when the file has been added to the project.
 */
export async function addFileToProject(
    file: File,
    projectName: string,
    session: string,
    overwrite = false
): Promise<void> {
    log(`trying to add file ${file.name} to project ${projectName}`);

    if (!projectsJsonExists()) init();
    const projectDir = path.join(uploadDir, projectName);

    // Check if the project exists
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    // Check if file exists already
    if (checkForFileInProjectDir(projectName, session, file.name) && !overwrite) {
        log(`File "${file.name}" already exists in project "${projectName}".`);
        throw new Error(`File "${file.name}" already exists in project "${projectName}".`);
    }

    try {
        const arrayBuffer: ArrayBuffer = await file.arrayBuffer();
        const buffer: Buffer = Buffer.from(arrayBuffer);
        mkdirSync(path.join(projectDir, session), { recursive: true });
        writeFileSync(path.join(projectDir, session, file.name), buffer);
        log(`file ${file.name} added to project ${projectName}`);

        // Update projects.json
        const projectsContent = readFileSync(projectsFilePath, "utf8");
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Ensure the files object and session array are initialized
        if (!projectsObject.projects[projectName].files) {
            projectsObject.projects[projectName].files = {};
        }
        if (!projectsObject.projects[projectName].files[session]) {
            projectsObject.projects[projectName].files[session] = [];
        }

        // Check if the file name already exists in the session array
        if (!projectsObject.projects[projectName].files[session].includes(file.name)) {
            // Now push the file name
            projectsObject.projects[projectName].files[session].push(file.name);
        }

        writeFileSync(projectsFilePath, JSON.stringify(projectsObject, null, 2));
        log(`file ${file.name} added to project ${projectName} in projects.json`);
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        throw new Error(`Failed to add file to project: ${(error as Error).message}`);
    }
}

/**
 * Deletes a file from a project.
 *
 * @param projectName - The name of the project.
 * @param fileName - The name of the file to be deleted.
 * @returns boolean to indicate if the file was deleted successfully.
 */
export function deleteFileFromProject(
    projectName: string,
    fileName: string,
    session: string
): boolean {
    if (checkForFileInProjectDir(projectName, session, fileName) === false) return false;
    try {
        log(`trying to delete file ${fileName} from project ${projectName} and session ${session}`);

        const projectDir = path.join(uploadDir, projectName);
        rmSync(path.join(projectDir, session, fileName));
        log(`file ${fileName} deleted from project ${projectName}`);

        // Update projects.json
        const projectsContent = readFileSync(projectsFilePath, "utf8");
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Ensure session exists and remove file from it
        if (
            !Object.prototype.hasOwnProperty.call(
                projectsObject.projects[projectName].files,
                session
            )
        ) {
            log(`Session "${session}" does not exist in project "${projectName}".`);
            throw new Error(`Session "${session}" does not exist in project "${projectName}".`);
        }

        projectsObject.projects[projectName].files[session] = projectsObject.projects[
            projectName
        ].files[session].filter((file: string) => file !== fileName);

        // If the session is empty after file deletion, remove the session
        if (projectsObject.projects[projectName].files[session].length === 0) {
            delete projectsObject.projects[projectName].files[session];
            log(`Session "${session}" deleted from project "${projectName}" as it became empty.`);
        }

        writeFileSync(projectsFilePath, JSON.stringify(projectsObject, null, 2));
        log(`file ${fileName} deleted from project ${projectName} in projects.json`);

        return true;
    } catch (error) {
        log(`Error deleting file ${fileName} from project ${projectName}: ${String(error)}`);
        return false;
    }
}

/**
 * Lists all files in a project.
 * @param projectName - The name of the project.
 * @returns An array of strings containing the names
 *  of the files in the project.
 * @throws An error if the project does not exist.
 */
export function listFilesInProject(projectName: string): Record<string, string[]> {
    //list files object from json
    log(`trying to list all files in project ${projectName}`);
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    const projectsContent = readFileSync(projectsFilePath, "utf8");
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    const project = projectsObject.projects[projectName];

    const files = project.files;
    log(`successfully listed all files in project ${projectName}`);
    return files;
}

/**
 * Retrieves the details of a project by its name.
 *
 * @param projectName - The name of the project to retrieve.
 * @returns An object containing the details of the project.
 * @throws An error if the projects.json file does not exist.
 */
export function getProject(projectName: string): ProjectDetails {
    log(`trying to get project ${projectName}`);
    if (!projectsJsonExists()) {
        log(`projects.json does not exist.`);
        throw new Error("projects.json does not exist.");
    }

    const projectsContent = readFileSync(projectsFilePath, "utf8");
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    log(`successfully got project ${projectName}`);

    return projectsObject.projects[projectName];
}

/**
 * Retrieves the content of a file from a specific project.
 * @param projectName - The name of the project.
 * @param fileName - The name of the file to retrieve.
 * @returns A Buffer containing the content of the file.
 * @throws An error if the file does not exist in the project.
 */
export function getProjectFile(projectName: string, session: string, fileName: string): Buffer {
    log(`trying to get file ${fileName} from project ${projectName}`);

    const projectDir = path.join(uploadDir, projectName);

    if (!checkForFileInProjectDir(projectName, session, fileName)) {
        log(`File "${fileName}" does not exist in project "${projectName}".`);
        throw new Error(`File "${fileName}" does not exist in project "${projectName}".`);
    }

    const fileBuffer = readFileSync(path.join(projectDir, fileName));
    log(`successfully got file ${fileName} from project ${projectName}`);
    return fileBuffer;
}

export function getProjectFileFromSession(
    projectName: string,
    session: string,
    fileName: string
): Buffer {
    log(`trying to get file ${fileName} from project ${projectName}`);

    const projectDir = path.join(uploadDir, projectName, session, fileName);

    if (!checkForFileInProjectDir(projectName, session, fileName)) {
        log(`File "${fileName}" does not exist in project "${projectName}".`);
        throw new Error(`File "${fileName}" does not exist in project "${projectName}".`);
    }

    const fileBuffer = readFileSync(projectDir);
    log(`successfully got file ${fileName} from project ${projectName}`);
    return fileBuffer;
}

/**
 * Retrieves all files from a project directory based on the file ending.
 * @param projectName - The name of the project directory.
 * @param fileEnding - The desired file ending.
 * @returns The names of all the files with the specified ending.
 */
export function getFilesFromProjectByEnding(projectName: string, fileEnding: string): string[] {
    log(`trying to get files with ending ${fileEnding} from project ${projectName}`);
    const projectDir = path.join(uploadDir, projectName);

    const getFilesRecursively = (dir: string): string[] => {
        const entries = readdirSync(dir, { withFileTypes: true });
        let files: string[] = [];

        for (const entry of entries) {
            const entryPath = path.join(dir, entry.name);
            if (entry.isDirectory()) {
                files = files.concat(getFilesRecursively(entryPath));
            } else if (entry.isFile() && entry.name.endsWith(fileEnding)) {
                files.push(entryPath);
            }
        }

        return files;
    };

    const matchingFiles = getFilesRecursively(projectDir);
    log(`successfully got ${matchingFiles.length} files with ending ${fileEnding}`);

    return matchingFiles;
}

/**
 * Adds metadata to a project in the projects.json file.
 * @param projectName - The name of the project.
 * @param key - The key of the metadata.
 * @param value - The value of the metadata.
 * @returns boolean to indicate if the metadata was added successfully.
 * @throws {Error} If projects.json does not exist or
 *  if the project does not exist.
 */
export function addMetaDataToProject(projectName: string, key: string, value: string): boolean {
    log(`trying to add metadata ${key}: ${value} to project ${projectName}`);
    if (!projectsJsonExists()) {
        log(`projects.json does not exist.`);
        throw new Error("projects.json does not exist.");
    }

    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    try {
        // Read the projects.json file
        const projectsContent = readFileSync(projectsFilePath, "utf8");
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Ensure the project exists in projects.json
        if (!Object.prototype.hasOwnProperty.call(projectsObject.projects, projectName)) {
            log(`Project "${projectName}" does not exist in projects.json.`);
            throw new Error(`Project "${projectName}" does not exist in projects.json.`);
        }

        // Update the metadata
        const project = projectsObject.projects[projectName];
        project.metadata[key] = value;

        // Write the updated projects object back to the file
        writeFileSync(projectsFilePath, JSON.stringify(projectsObject, null, 2));
        log(
            `metadata ${key}: ${value} added to
             project ${projectName} in projects.json`
        );
        return true;
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        return false;
    }
}
/**
 *
 * @param projectName the name of the project
 * @param key the name of the metadata to delete
 * @returns a boolean to indicate if the metadata was deleted successfully
 */
export function deleteMetadataFromProject(projectName: string, key: string): boolean {
    log(`trying to delete metadata ${key} from project ${projectName}`);
    if (!projectsJsonExists()) {
        log(`projects.json does not exist.`);
        throw new Error("projects.json does not exist.");
    }

    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    try {
        // Read the projects.json file
        const projectsContent = readFileSync(projectsFilePath, "utf8");
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Ensure the project exists in projects.json
        if (!Object.prototype.hasOwnProperty.call(projectsObject.projects, projectName)) {
            log(`Project "${projectName}" does not exist in projects.json.`);
            throw new Error(`Project "${projectName}" does not exist in projects.json.`);
        }

        // Update the metadata
        const project = projectsObject.projects[projectName];
        delete project.metadata[key];

        // Write the updated projects object back to the file
        writeFileSync(projectsFilePath, JSON.stringify(projectsObject, null, 2));
        log(
            `metadata ${key} deleted from project 
            ${projectName} in projects.json`
        );
        return true;
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        return false;
    }
}

/**
 * Changes the metadata value for a given key in a project directory.
 * Deletes the existing metadata with the given key
 *  and adds the new metadata with the updated value.
 * @param projectDir - The path to the project directory.
 * @param key - The key of the metadata to be changed.
 * @param newVal - The new value for the metadata.
 * @returns boolean to indicate if the metadata was changed successfully.
 */
export function changeMetaDataInProject(projectDir: string, key: string, newVal: string): boolean {
    try {
        log(
            `trying to change metadata ${key} 
            to ${newVal} in project ${projectDir}`
        );
        deleteMetadataFromProject(projectDir, key);
        addMetaDataToProject(projectDir, key, newVal);
        return true;
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        return false;
    }
}

/**
 * Retrieves the metadata for a project.
 * @param projectName - The name of the project.
 * @returns An object containing the metadata for the project.
 * @throws An error if the project does not exist.
 */
export function getProjectMetadata(projectName: string): Record<string, string> {
    log(`trying to get metadata for project ${projectName}`);
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    const projectsContent = readFileSync(projectsFilePath, "utf8");
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    log(`successfully got metadata for project ${projectName}`);
    return projectsObject.projects[projectName].metadata;
}

/**
 * Retrieves the value of a specific metadata key for a project.
 * @param projectName - The name of the project.
 * @param key - The key of the metadata.
 * @returns The value of the metadata key.
 * @throws An error if the project does not exist or
 *  if the metadata key does not exist.
 */
export function getProjectMetadataValue(projectName: string, key: string): string {
    log(`trying to get metadata ${key} for project ${projectName}`);
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    const projectsContent = readFileSync(projectsFilePath, "utf8");
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

    if (!Object.prototype.hasOwnProperty.call(projectsObject.projects[projectName].metadata, key)) {
        log(`Metadata key "${key}" does not exist for project "${projectName}".`);
        throw new Error(`Metadata key "${key}" does not exist for project "${projectName}".`);
    }
    log(`successfully got metadata ${key} for project ${projectName}`);
    return projectsObject.projects[projectName].metadata[key];
}

/**
 * Retrieves the ID of a project based on its name.
 * @param projectName - The name of the project.
 * @returns ID of the project.
 * @throws If the project does not exist.
 */
export function getProjectId(projectName: string): string {
    log(`trying to get id for project ${projectName}`);
    if (!checkForProjectDir(projectName)) {
        log(`Project "${projectName}" does not exist.`);
        throw new Error(`Project "${projectName}" does not exist.`);
    }

    const projectsContent = readFileSync(projectsFilePath, "utf8");
    const projectsObject = JSON.parse(projectsContent) as ProjectsObject;
    log(`successfully got id for project ${projectName}`);
    return projectsObject.projects[projectName].id;
}

/**
 * Renames a session by updating its name in the
 *  projects.json file and renaming its directory.
 * @param projectName - The name of the project.
 * @param sessionName - The current name of the session.
 * @param newName - The new name for the session.
 * @returns boolean to indicate if the project was renamed successfully.
 */
export function renameSession(projectName: string, sessionName: string, newName: string): boolean {
    log("trying to rename session with name ${sessionName} to ${newName}");
    if (!projectsJsonExists()) return false;
    try {
        const sessionDir = path.join(uploadDir, projectName, sessionName);
        const newSessionDir = path.join(uploadDir, projectName, newName);

        // Read the projects.json file to check if the session already exists within the project

        const projectsContent = readFileSync(projectsFilePath, "utf8");
        const projectsObject: ProjectsObject = JSON.parse(
            projectsContent
        ) as unknown as ProjectsObject;

        // Check if the project already exists
        if (!Object.prototype.hasOwnProperty.call(projectsObject.projects, projectName)) {
            log("Project ${projectName} does not exist.");
            throw new Error("Project ${projectName} does not exist.");
        }

        const project = projectsObject.projects[projectName];

        // Check if the session already exists within the project
        if (Object.prototype.hasOwnProperty.call(project.files, sessionName)) {
            log("Session ${sessionName} already exists within the project ${projectName}");
        }

        // Check if the new session name already exists within the project
        if (Object.prototype.hasOwnProperty.call(project.files, newName)) {
            log("Session ${newName} already exists within the project ${projectName}");
        }

        // Since the session exists within the project, proceed to rename it in the JSON
        project.files[newName] = project.files[sessionName];
        delete project.files[sessionName];

        // Write the updated sessions object back to the file
        writeFileSync(projectsFilePath, JSON.stringify(projectsObject, null, 2), "utf8");
        log("session name updates in JSON from ${sessionName} to ${newName}");

        // Rename the session directory
        renameSync(sessionDir, newSessionDir);
        log("Session directory renamed from ${sessionName} to ${newName}");
        return true;
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        return false;
    }
}

/**
 * Deletes a session within a project by its name.
 * @param projectName - The name of the project.
 * @param sessionName - The name of the session to delete.
 * @returns boolean to indicate if the session was deleted successfully.
 */
export function deleteSession(projectName: string, sessionName: string): boolean {
    log("trying to delete session with name ${sessionName} wthin the project ${projectName}");
    if (!projectsJsonExists()) return false;

    try {
        const sessionDir = path.join(uploadDir, projectName, sessionName);

        const projectsContent = readFileSync(projectsFilePath, "utf8");
        const projectsObject = JSON.parse(projectsContent) as ProjectsObject;

        // Check if the project already exists
        if (!Object.prototype.hasOwnProperty.call(projectsObject.projects, projectName)) {
            log("Project ${projectName} does not exist.");
            throw new Error("Project ${projectName} does not exist.");
        }

        const project = projectsObject.projects[projectName];

        // Check if the session already exists within the project
        if (Object.prototype.hasOwnProperty.call(project.files, sessionName)) {
            log("Session ${sessionName} already exists within the project ${projectName}");
        }

        // Since the session exists within the project, proceed to delete it
        rmSync(sessionDir, { recursive: true });
        log("Session directory ${sessionName} deleted.");

        // Remove the session from the project
        delete project.files[sessionName];

        // Write the updated project back to the file
        writeFileSync(projectsFilePath, JSON.stringify(projectsObject, null, 2), "utf8");
        log("Session ${sessionName} wthin project ${projectName} deleted from projects.json.");
        return true;
    } catch (error) {
        log(`An error occurred: ${String(error)}`);
        return false;
    }
}

/**
 * retrieves the settings for a specific project by reading the corresponding `settings.json` file.
 *
 * @param projectName the name of the project whose settings need to be retrieved
 * @returns the content of the settings.json as a string, or null if an error occurs
 */
export function getProjectSettings(projectName: string): string | null {
    try {
        const settingsPath = path.join(process.cwd(), "uploads", projectName, "settings.json");
        log(`Trying to retrieve settings from: ${settingsPath}`);

        // read the settings.json file as a string
        const settingsContent = readFileSync(settingsPath, "utf-8");
        return settingsContent;
    } catch (error) {
        log(`An error occurred while retrieving settings: ${String(error)}`);
        return null;
    }
}
