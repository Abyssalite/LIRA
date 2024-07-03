<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    let files: string[] = [];
    let file : string;
    export let projectName: string;

    /**
     * Initializes the file manager and retrieves the list of files on component mount.
     */
    onMount(async () => {
        await fm.init();
        files = await fm.listFiles(projectName);
        
        // check if files is an error or array and search for session name
        if (files instanceof Error) {
            console.error(files);
        } else {
            for (let i = 0; i < files.length; i++) {
                if (files[i].includes("session")) {
                    file = files[i];
                }
            }
        }
    });
</script>

<ul>
    {file}
</ul>
