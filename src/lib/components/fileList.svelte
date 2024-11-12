<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    // Exported properties
    export let projectName: string;
    export let sessionName: string;
    export let update: boolean;

    // List of all files of project
    let allProjectFiles: string[] = [];

    // Currently selected file
    let file: string;

    /**
     * Initializes the file manager and retrieves the list of files for the given project.
     * @returns {Promise<void>} - A promise that resolves when the file list is updated.
     * @throws {Error} - An error if the file list cannot be updated.
     */
    async function updateFileList(): Promise<void> {
        try {
            allProjectFiles = await fm.listFiles(projectName);
            file = allProjectFiles[sessionName];
        } catch (error) {
            console.error("Error updating file list:", error);
        }
    }

    /**
     * Lifecycle function that runs after the component is mounted.
     * Initializes the file manager and updates the file list.
     */
    onMount(async () => {
        await fm.init();
        await updateFileList();
    });

    /**
     * Reactive statement that updates the file list when the update flag is set to true.
     * Resets the update flag to avoid an infinite loop.
     * @param {boolean} update - The update flag.
     */
    $: if (update === true) {
        void (async () => {
            try {
                await updateFileList();
                update = false;
            } catch (error) {
                console.error("Error in reactive statement:", error);
            }
        })();
    }
</script>

<!-- @component
FileList Component
Die Komponente zeigt eine Liste von Dateien für eine Session oder Projekt an und ermöglicht die Veraltung der Dateien.
Eigenschaften:
- 'projectName': Name des Projekts
- 'sessionName': Name der Session
- 'update': boolean zur aktualiserung der Dateiliste
Funktionalität:
- Filemananger wird initialisiert über 'updateFileList()'' -->
<ul>
    {#if file}
        <li>{file}</li>
    {:else}
        <li>Keine Datei hochgeladen</li>
    {/if}
</ul>
