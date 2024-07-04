<!-- HAUPTSEITE -->
<script lang="ts">
    //kit.svelte.dev/docs/load
    // export let data: {
    //     project: {
    //         project_name: string;
    //         title: string;
    //         description: string;
    //         audios: {
    //             audio_id: string;
    //             title: string;
    //             audio_src: string;
    //             description: string;
    //         }[];
    //     };
    //     audio: {
    //         audio_id: string;
    //         title: string;
    //         audio_src: string;
    //         description: string;
    //     };
    // };
    export let data;
    console.log(data.project.files[data.files]);

    import { onMount } from "svelte";
    import { writable } from "svelte/store";
    import AudioVisualizer from "$lib/components/AudioVisualizer.svelte";
    import TextView from "$lib/components/TextView.svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { page } from "$app/stores";

    let projectName = $page.params.project_name;
    let sessionName = $page.params.audio_id;

    let progress = "0";

    async function fetchProgress() {
        // Liste der Files mit namen projectName
        let files = await fm.listFiles(projectName);
        let file;

        if (files[sessionName] === undefined) {
            console.error("Session nicht gefunden");
            return;
        } else {
            file = files[sessionName];
        }

        try {
            const response = await fetch(
                `http://localhost:5173/api/v1/vosk?file=${projectName}/${sessionName}/${file}`
            );
            progress = await response.text();
            console.log("Fortschritt:", progress);
        } catch (error) {
            console.error("Fehler beim Abrufen des Fortschritts:", error);
        }
    }

    onMount(() => {
        fetchProgress();
    });

</script>

<div class="header">
    <h1 class="text-2xl font-bold mb-4">Projekt: {projectName} - Session: {sessionName}</h1>
</div>

<div class="section">
    {#if progress !== "100"}
        <div class="progress">
            Fortschritt: {progress}%
        </div>
    {:else}
        <AudioVisualizer />
        <TextView />
    {/if}
</div>

<!-- <h2>{data.audio.title}</h2>
<div>{data.audio.description}</div> -->

<style>
    .header {
        text-align: center;
        margin-bottom: 2rem;
    }
    .section {
        margin-bottom: 2rem;
        padding: 1rem;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        background-color: #f9fafb;
    }
    .progress {
        text-align: center;
        font-size: 1.5rem;
    }
</style>
