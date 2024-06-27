<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    let files: string[] = [];
    export let projectName: string;
    
    //TODO: Add sessionName to the file list
    export let sessionName: string;

    /**
     * Initializes the file manager and retrieves the list of files on component mount.
     */
    onMount(async () => {
        await fm.init();
        files = await fm.listFiles(projectName);
    });
</script>

<ul>
    {#each files as file}
        <li>{file}</li>
    {/each}
</ul>
