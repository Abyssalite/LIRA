<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    let files: string[] = [];
    export let projectName: string;

    /**
     * Initializes the file manager and retrieves the list of files on component mount.
     */
    onMount(async () => {
        await fm.init();
        files = await fm.listFiles(projectName);
    });

</script>

<h2>Bereits hochgeladene Dateien:</h2>

<ul>
    {#each files as file}
        <li>{file}</li>
    {/each}
</ul>
