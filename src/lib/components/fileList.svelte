<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    let allProjectFiles: string[] = [];
    let file: string;
    export let projectName: string;
    export let sessionName: string;

    /**
     * Initializes the file manager and retrieves the list of files on component mount.
     */
    onMount(async () => {
        await fm.init();
    });

    // jede sekunde die dateien neu laden
    setInterval(async () => {
        allProjectFiles = await fm.listFiles(projectName);
        file = allProjectFiles[sessionName];
    }, 1000);

</script>

<ul>
    {#if file}
        <li>{file}</li>
    {:else}
        <li>Keine Datei hochgeladen</li>
    {/if}
</ul>
