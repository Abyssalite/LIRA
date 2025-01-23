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

export function deleteSessionItems(projectName: string) {
    const projectsFilePath: string = path.join(process.cwd(), "uploads", "projects.json");
    const jsonData: ProjectsJson = JSON.parse(fs.readFileSync(projectsFilePath, "utf-8"));

    const sessions = getSessionNameAndFiles(jsonData, projectName);

    // Projektordner ermitteln
    const projectFolderPath = path.join(process.cwd(), "uploads", projectName);

    // Prüfen, ob der Projektordner existiert
    if (!fs.existsSync(projectFolderPath)) {
        console.error("Project folder not found:", projectFolderPath);
        return;
    }

    for (const session of sessions) {
        const sessionFolderPath = path.join(projectFolderPath, session.session);

        // Prüfen, ob der Session-Ordner existiert
        if (!fs.existsSync(sessionFolderPath)) {
            console.log("Session folder not found:", sessionFolderPath);
            continue;
        }

        // Lese alle Dateien im Session-Ordner
        const filesInSession = fs.readdirSync(sessionFolderPath);

        for (const file of filesInSession) {
            const filePath = path.join(sessionFolderPath, file);

            // Überspringe die .wav-Datei und den manuscript-Ordner
            if (file === session.files[0] || file === "manuscript") {
                console.log("Skipping:", filePath);
                continue;
            }

            // Lösche die Datei oder den Ordner
            try {
                if (fs.lstatSync(filePath).isDirectory()) {
                    // Verzeichnis rekursiv löschen
                    fs.rmSync(filePath, { recursive: true, force: true });
                    console.log("Deleted folder:", filePath);
                } else {
                    // Datei löschen
                    fs.unlinkSync(filePath);
                    console.log("Deleted file:", filePath);
                }
            } catch (error) {
                console.error("Failed to delete:", filePath, "Error:", error);
            }
        }
    }
}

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
