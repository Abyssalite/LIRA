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

    import { onMount } from "svelte";
    import { writable } from "svelte/store";
    import AudioVisualizer from "$lib/components/AudioVisualizer.svelte";
    import TextView from "$lib/components/TextView.svelte";
    import * as fm from "$lib/fileManagerBrowser";

    export let projectName: string;
    export let sessionName: string;

    let progress = writable(0);
    let progressSum = writable(0);
    let counterFiles = writable(0);

    console.log("projectName: ", projectName);

    async function fetchProgress() {
        // Liste der Files mit namen projectName
        let files = await fm.listFiles(projectName);
        let progressFile = writable(0);

        // TODO Files aussortieren welche nicht zum Aufnahmetag passen, nach Session / Metadaten filtern?
        
        counterFiles.set(files.length);

        // für jedes file in files den progress abfragen und einen gemeinsamen 
        for (let file of files) {
            try {
                const response = await fetch(`http://localhost:5173/api/v1/vosk?file=${file}`);
                const data = await response.json();
                progressFile.set(data.progressFile);
                progressSum.update(n => n + data.progressFile);
            } catch (error) {
                console.error("Fehler beim Abrufen des Fortschritts:", error);
            }
        }
    }

    onMount(() => {
        fetchProgress();
    });

    $: $progress = $progressSum / $counterFiles;

</script>

<div class="container">
    <div class="header">
        <h1 class="text-2xl font-bold mb-4">Projekt: {projectName} - Session: {sessionName}</h1>
    </div>

    <div class="section">
        {#if $progress < 100}
            <div class="progress">
                Fortschritt: {$progress}%
            </div>
        {:else}
            <AudioVisualizer />
            <TextView />
        {/if}
    </div>
</div>

<!-- <h2>{data.audio.title}</h2>
<div>{data.audio.description}</div> -->

<style>
    .container {
        max-width: 800px;
        margin: 0 auto;
        padding: 1rem;
    }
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
