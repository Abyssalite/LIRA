import * as fs from "fs";
import path from "path";

interface ProjectFiles {
    [key: string]: string[];
}

interface Metadata {
    created: string;
    publisher: string;
    speaker: string;
}

interface Project {
    name: string;
    id: string;
    files: ProjectFiles;
    metadata: Metadata;
}

interface ProjectsJson {
    projects: {
        [key: string]: Project;
    };
}

/**
 * Deletes unnecessary session items, such as files and folders, within the
 * folder of the given project.
 * Exceptions ar made for specific files and the manuscript folder.
 * 
 * @param projectName string - the name of the project to clean up.
 * @returns 
 */
export function deleteSessionItems(projectName: string) {
    const projectsFilePath: string = path.join(process.cwd(), "uploads", "projects.json");
    const jsonData: ProjectsJson = JSON.parse(fs.readFileSync(projectsFilePath, "utf-8"));

    const sessions = getSessionNameAndFiles(jsonData, projectName);

    const projectFolderPath = path.join(process.cwd(), "uploads", projectName);

    if (!fs.existsSync(projectFolderPath)) {
        console.error("Project folder not found:", projectFolderPath);
        return;
    }

    for (const session of sessions) {
        const sessionFolderPath = path.join(projectFolderPath, session.session);

        if (!fs.existsSync(sessionFolderPath)) {
            console.log("Session folder not found:", sessionFolderPath);
            continue;
        }

        const filesInSession = fs.readdirSync(sessionFolderPath);

        for (const file of filesInSession) {
            const filePath = path.join(sessionFolderPath, file);

            if (file === session.files[0] || file === "manuscript") {
                console.log("Skipping:", filePath);
                continue;
            }

            try {
                if (fs.lstatSync(filePath).isDirectory()) {
                    fs.rmSync(filePath, { recursive: true, force: true });
                    console.log("Deleted folder:", filePath);
                } else {
                    fs.unlinkSync(filePath);
                    console.log("Deleted file:", filePath);
                }
            } catch (error) {
                console.error("Failed to delete:", filePath, "Error:", error);
            }
        }
    }
}


/**
 * Retrieves the session names and their associated files for a given project.
 * 
 * @param data ProjectsJson - the data from the projects.json.
 * @param projectName string - the name of the given project-
 * @returns an array of objects, each containing a session name and a list of files in the project.
 */
function getSessionNameAndFiles(
    data: ProjectsJson,
    projectName: string
): { session: string; files: string[] }[] {
    const project = data.projects[projectName];
    if (!project) {
        throw new Error("Project not found");
    }

    const sessions = project.files;

    return Object.keys(sessions)
        .filter((key) => sessions[key].some((file) => file.endsWith(".wav")))
        .map((key) => ({ session: key, files: sessions[key] }));
}
