import { SVELTE_URL } from "./environment";

/**
 * Inits the fileManager by creating the uploads directory and
 * the projects.json file if they do not exist.
 *  Only has to be called once at the start of the application.
 *
 */
export async function init() {
    try {
        await fetch(SVELTE_URL + "/api/v1/fileManager/init", {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while initializing the file manager." + errorString);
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
export async function createProject(projectName: string) {
    try {
        await fetch(SVELTE_URL + "/api/v1/fileManager/createProject", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        });
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while creating the project." + errorString);
    }
}

/**
 * Renames a project by updating its name in the
 *  projects.json file and renaming its directory.
 * @param projectName - The current name of the project.
 * @param newName - The new name for the project.
 * @returns boolean to indicate if the project was renamed successfully.
 */
export async function renameProject(projectName: string, newName: string) {
    try {
        await fetch(SVELTE_URL + "/api/v1/fileManager/renameProject", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, newName })
        });
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while renaming the project." + errorString);
    }
}

/**
 * Retrieves a list of projects from the projects.json file.
 * @returns An array of ProjectsObject objects.
 */
export async function listProjects() {
    try {
        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/listProjects", {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while listing the projects." + errorString);
    }
}

/**
 * Deletes a project by its name.
 * @param projectName - The name of the project to delete.
 * @returns boolean to indicate if the project was deleted successfully.
 */

export async function deleteProject(projectName: string): Promise<boolean> {
    try {
        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/deleteProject", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        });

        if (!response.ok) {
            return false;
        }
        const responseData = await response.json();
        if (responseData.success === false || responseData.deleted === false) {
            return false;
        }
        return true;
    } catch (error) {
        console.error("An error occurred while deleting the project:", error);
        throw new Error("An error occurred while deleting the project.");
    }
}

/**
 * Adds a file to a project. Use await.
 *
 * @param file - The file to be added.
 * @param projectName - The name of the project.
 * @returns A promise that resolves when the file has been added to the project.
 */
//TODO proper return values for error handling
export async function addFile(projectName: string, session: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("projectName", projectName);
    formData.append("session", session);

    try {
        await fetch(SVELTE_URL + "/api/v1/fileManager/addFileToProject", {
            method: "POST",
            body: formData
        });
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while adding the file to the project." + errorString);
    }
}

/**
 * Deletes a file from a project.
 *
 * @param projectName - The name of the project.
 * @param fileName - The name of the file to be deleted.
 * @returns boolean to indicate if the file was deleted successfully.
 */
export async function deleteFile(fileName: string, session: string, projectName: string) {
    try {
        await fetch(SVELTE_URL + "/api/v1/fileManager/deleteFile", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, session, fileName })
        });
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while deleting the file." + errorString);
    }
}

/**
 * Lists all files in a project.
 * @param projectName - The name of the project.
 * @returns An array of strings containing the names
 *  of the files in the project.
 * @throws An error if the project does not exist.
 */
export async function listFiles(projectName: string) {
    try {
        //console.log("Listing files for project:", projectName);

        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/listFiles", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        });

        // Debug: Log response status and body
        //console.log("Response status:", response.status);

        const text = await response.text();
        //console.log("Response body:", text);

        // Check if the response is empty
        if (!text) {
            throw new Error("Empty response received while listing files.");
        }

        // Parse and return the JSON response
        const json = JSON.parse(text);
        //console.log("Parsed JSON response:", json);

        return json; // Directly return the parsed JSON object
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while listing the files: " + errorString);
    }
}
/**
 * Retrieves the details of a project by its name.
 *
 * @param projectName - The name of the project to retrieve.
 * @returns An object containing the details of the project.
 * @throws An error if the projects.json file does not exist.
 */
export async function getProject(projectName: string) {
    try {
        //console.log("Fetching project:", projectName);

        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/getProject", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        });

        // Debugging: Log the response status and body
        //console.log("Response status:", response.status);

        const text = await response.text();
        //console.log("Response body:", text);

        // Check if the response body is empty or not JSON
        if (!text) {
            throw new Error("Empty response received from the server.");
        }

        try {
            const json = JSON.parse(text);
            //console.log("Parsed JSON response:", json);

            // Validate JSON structure
            if (!json.name || !json.files || !json.metadata) {
                throw new Error("Invalid project structure in the JSON response.");
            }

            return Object.assign(json, { exists: true });
        } catch (jsonError) {
            if (jsonError instanceof Error) {
                throw new Error("Invalid JSON response: " + jsonError.message);
            }
            throw new Error("Invalid JSON response: Unknown error occurred during JSON parsing.");
        }
    } catch (error) {
        if (error instanceof Error) {
            console.error("An error occurred while getting the project:", error);
            throw new Error("An error occurred while getting the project: " + error.message);
        }
        console.error("An unexpected error occurred:", error);
        throw new Error("An unexpected error occurred while getting the project.");
    }
}
/**
 * Retrieves all files from a project directory based on the file ending.
 * @param projectName - The name of the project directory.
 * @param fileEnding - The desired file ending.
 * @returns The names of all the files with the specified ending.
 */
export async function getFilesByEnding(projectName: string, fileEnding: string) {
    try {
        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/getFilesByEnding", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, fileEnding })
        });

        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while getting the files." + errorString);
    }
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
export async function addMetaData(projectName: string, key: string, value: string) {
    try {
        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/addMetaData", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, key, value })
        });

        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while adding the metadata." + errorString);
    }
}
/**
 *
 * @param projectName the name of the project
 * @param key the name of the metadata to delete
 * @returns a boolean to indicate if the metadata was deleted successfully
 */

export async function deleteMetaData(projectName: string, key: string) {
    try {
        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/deleteMetaData", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, key })
        });

        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while deleting the metadata." + errorString);
    }
}
/**
 * Retrieves the metadata for a project.
 * @param projectName - The name of the project.
 * @returns An object containing the metadata for the project.
 * @throws An error if the project does not exist.
 */
export async function getMetaData(projectName: string) {
    try {
        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/getMetaData", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        });

        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while getting the metadata." + errorString);
    }
}
/**
 * Retrieves the ID of a project based on its name.
 * @param projectName - The name of the project.
 * @returns ID of the project.
 * @throws If the project does not exist.
 */
export async function getId(projectName: string) {
    try {
        const response = await fetch(SVELTE_URL + "/api/v1/fileManager/getID", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        });

        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while getting the ID." + errorString);
    }
}

/**
 * Renames a session by updating its name in the
 *  projects.json file and renaming its directory.
 * @param projectName - The name of the project.
 * @param sessionName - The current name of the session.
 * @param newName - The new name for the session.
 * @returns boolean to indicate if the session was renamed successfully.
 */
export async function renameSession(projectName: string, sessionName: string, newName: string) {
    try {
        await fetch(SVELTE_URL + "/api/v1/fileManager/renameSession", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, sessionName, newName })
        });
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while renaming the project." + errorString);
    }
}

/**
 * Deletes a session within a project by its name.
 * @param projectName - The name of the project.
 * @param sessionName - The name of the session to delete.
 * @returns boolean to indicate if the session was deleted successfully.
 */
export async function deleteSession(projectName: string, sessionName: string) {
    try {
        await fetch(SVELTE_URL + "/api/v1/fileManager/deleteSession", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, sessionName })
        });
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while deleting the project." + errorString);
    }
}

export async function checkFile(projectName: string, session: string, fileName: string) {
    try {
        const result = await fetch(SVELTE_URL + "/api/v1/fileManager/checkFile", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, session, fileName })
        });
        return result.json();
    } catch (error) {
        throw new Error(("An error occurred while deleting the project." + error) as string);
    }
}
