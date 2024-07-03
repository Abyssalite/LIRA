<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    let files: string[] = [];
    let file: string;
    export let projectName: string;
    export let sessionName: string;

    /**
     * Initializes the file manager and retrieves the list of files on component mount.
     */
    onMount(async () => {
        await fm.init();
        files = await fm.listFiles(projectName);
        console.log(projectName)

        // check if files is an error or array and search for session name (audio id)
        if (files instanceof Error || !Array.isArray(files)) {
            console.log("fileList: Fehler beim Laden der Dateien oder keine Dateien vorhanden"); 
        } else {
            for (let i = 0; i < files.length; i++) {
                // TODO audio id mit sessionName vergleichen?
                // listFiles Browser 
                // listFiles Server checken 
            }
        }
    });
</script>

<ul>
    {#if file}
        <li>{file}</li>
    {:else}
        <li>Keine Datei hochgeladen</li>
    {/if}
</ul>
