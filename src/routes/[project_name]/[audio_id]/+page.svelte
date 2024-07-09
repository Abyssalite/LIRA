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
    import { stringify } from "uuid";

    let projectName = $page.params.project_name;
    let sessionName = $page.params.audio_id;

    let progress = "0";
    let progressInt = 0;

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
            // string progress to int
            progressInt = parseInt(progress);
            console.log("Fortschritt:", progress);
        } catch (error) {
            console.error("Fehler beim Abrufen des Fortschritts:", error);
        }

        setTimeout(fetchProgress, 3000);
    }

    onMount(() => {
        fetchProgress();
    });
</script>

<div class="header">
    <h1 class="text-2xl font-bold mb-4">Projekt: {projectName} - Session: {sessionName}</h1>
</div>

<div class="section">
    {#if progressInt < 99}
        <div class="progress-section">
            Fortschritt Transkription:
            <div class="progress-bar">
                <div class="bar" style="width: {progressInt}%">{progressInt}%</div>
            </div>
        </div>
    {:else}
        <AudioVisualizer />
        <TextView />
    {/if}
</div>
<button class="btn-back" on:click={() => (window.location.href = `/${projectName}`)}>
    Zurück zur Aufnahmeübersicht
</button>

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
    .progress-section {
        text-align: center;
        font-size: 1.5rem;
    }

    .progress-bar {
        background-color: #e8e7e7;
        margin: 1rem 0;
        border-radius: 5px;
        height: 40px;
        width: 100%;
    }
    .bar {
        background-color: #f97316;
        border-radius: 5px;
        height: 40px;
        width: 0;
    }
    .btn-back {
        background-color: #c7c6c6;
        color: white;
        font-weight: bold;
        padding: 0.5rem;
        border-radius: 4px;
    }
    .btn-back:hover {
        background-color: #f97316;
    }

</style>
