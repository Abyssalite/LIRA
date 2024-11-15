import * as fm from "$lib/fileManagerBrowser";
import type { ProjectDetails } from "../../types";

/**
 * Load the project and validate the existence of the project and audio file.
 * @param params The name of the project and the audio file ID.
 * @returns {ProjectDetails | null} The project data if it exists and has the specified audio file.
 */
export async function load({ params }: { params: { project_name: string; audio_id: string } }) {
    let project: ProjectDetails;
    const { project_name, audio_id } = params;

    try {
        // Lade das Projekt basierend auf dem Projektnamen
        project = await fm.getProject(project_name);

        // Überprüfe, ob das Projekt existiert
        if (!project || !project.exists) {
            console.error("Projekt existiert nicht.");
            return { project: null };
        }

        // Überprüfe, ob die angegebene audio_id im Projekt vorhanden ist
        if (!project.files[audio_id]) {
            console.error("Die angegebene Audio-Datei-ID existiert nicht im Projekt.");
            return { project: null };
        }
    } catch (error) {
        console.error("Fehler beim Abrufen der Projektdaten:", error);
        return { project: null };
    }

    return {
        project,
        files: audio_id // Falls eine gültige `audio_id` vorhanden ist
    };
}
