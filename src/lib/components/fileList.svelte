<!--
  Svelte @component that displays a list of files for a given project and session.
  
  Props:
  - `projectName` (string): The name of the project.
  - `sessionName` (string): The name of the session.
  - `update` (boolean): A flag to trigger the update of the file list.
  
  State:
  - `allProjectFiles` (Record<string, string[]>): A record of all files in the project.
  - `file` (string[]): The currently selected file for the session.
  
  Functions:
  - `updateFileList`: Initializes the file manager and retrieves the list of files for the given project.
  - `onMount`: Lifecycle function that runs after the component is mounted. Initializes the file manager and updates the file list.
  
  Reactive Statements:
  - Updates the file list when the `update` flag is set to true and resets the flag to avoid an infinite loop.
  
  Template:
  - Displays the list of files for the session or a message if no files are uploaded.
 /
-->
<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    // Exported properties
    export let projectName: string;
    export let sessionName: string;
    export let update: boolean;

    // List of all files of project
    let allProjectFiles: Record<string, string[]>;

    // Currently selected file
    let file: string[];

    /**
     * Initializes the file manager and retrieves the list of files for the given project.
     * @returns {Promise<void>} - A promise that resolves when the file list is updated.
     * @throws {Error} - An error if the file list cannot be updated.
     */
    async function updateFileList(): Promise<void> {
        try {
            allProjectFiles = await fm.listFiles(projectName);
            /*console.log("Project Name:", projectName);
            console.log("Session Name:", sessionName);
            console.log("All Project Files:", allProjectFiles);*/
            file = allProjectFiles[sessionName];
            //console.log("Selected File:", file);
        } catch (error) {
            console.error("Error updating file list:", error);
        }
    }

    /**
     * Lifecycle function that runs after the component is mounted.
     * Initializes the file manager and updates the file list.
     */
    onMount(async () => {
        //console.log("File list - All Project Files:", allProjectFiles);
        //console.log("File list - File for Session:", file);

        try {
            await fm.init();
            //console.log("File Manager initialized.");
            await updateFileList();
        } catch (error) {
            console.error("Error during onMount:", error);
        }
    });

    /**
     * Reactive statement that updates the file list when the update flag is set to true.
     * Resets the update flag to avoid an infinite loop.
     * @param {boolean} update - The update flag.
     */
    $: if (update) {
        void (async () => {
            try {
                //console.log("Reactive update triggered. Updating file list...");
                await updateFileList();
                update = false;
            } catch (error) {
                console.error("Error in reactive statement:", error);
            }
        })();
    }
</script>

<ul>
    {#if file}
        <li>{file}</li>
    {:else}
        <li>Keine Datei hochgeladen</li>
    {/if}
</ul>
