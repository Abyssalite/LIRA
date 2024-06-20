<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    let files: string[] = [];
    let projectDir = "test";

    onMount(async () => {
        await fm.init();
        files = await fm.listFilesInProject(projectDir);
    });

</script>

<h2>Bereits hochgeladene Dateien: </h2>

<ul>
    {#each files as file}
        <li>
            {file}
        </li>
    {/each}
</ul>

