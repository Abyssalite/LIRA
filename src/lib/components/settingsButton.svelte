<script lang="ts">
    import { onMount } from "svelte";

    export let title: string;

    let url = "http://localhost:5173/api/v1/fileManager/getProjectSettings?name=" + title;

    onMount(async () => {
        const response = await fetch(url);
        const data = await response.json();

        if (response.ok) {
            outputElement.textContent = JSON.stringify(data, null, 2);
        } else {
        }
    });
</script>
