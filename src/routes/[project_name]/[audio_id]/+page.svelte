<!-- HAUPTSEITE -->
<script lang="ts">
    //kit.svelte.dev/docs/load
    //export let data: {
    //    project: {
    //        project_name: string;
    //        title: string;
    //        description: string;
    //        audios: {
    //            audio_id: string;
    //            title: string;
    //            audio_src: string;
    //            description: string;
    //        }[];
    //    };
    //    audio: {
    //        audio_id: string;
    //        title: string;
    //        audio_src: string;
    //        description: string;
    //    };
    //};
    import { onMount } from "svelte";
    import AudioVisualizer from "$lib/components/AudioVisualizer.svelte";
    import TextView from "$lib/components/TextView.svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { page } from "$app/stores";
    import Heatmap from "$lib/components/Heatmap.svelte";
    import { SVELTE_URL } from "$lib/environment.js";
    import { isHover, isDelete } from "$lib/errorHoverStore";
    import type { WordData } from "$lib/dataStore";
    import { loadWordData, filteredWords } from "$lib/dataStore";
    import ErrorDetailModal from "$lib/components/HoverErrorMarkers/errorDetailModal.svelte";

    // Get project name and session name from URL
    let projectName = $page.params.project_name;

    // Get audio id from URL
    let sessionName = $page.params.audio_id;

    // Progress of transcription and conversion
    let progress = {
        conversion: 0,
        transcription: 0
    };
    let words: WordData[] = [];
    $: if ($isDelete) {
        void fetchWordData();
    }

    // Boolean to show the transcription even if it is not finished
    let viewButton = false;
    let filePath: string;
    let dataPromise: Promise<boolean>;

    /**
     * Fetches the progress of the transcription.
     * is called recursively every 3 seconds.
     * @returns {Promise<void>}
     * @throws {Error} - Error fetching progress
     */
    async function fetchProgress(): Promise<void> {
        // Get the file path with fileManager
        let files: Record<string, string> = await fm.listFiles(projectName);
        let file: string;

        if (files[sessionName] === undefined) {
            console.error("Session nicht gefunden");
            return;
        } else {
            file = files[sessionName];
            filePath = `${projectName}/${sessionName}/${file}`;
        }

        try {
            const response = await fetch(
                SVELTE_URL + `/api/v1/vosk?file=${projectName}/${sessionName}/${file}`
            );
            progress = await response.json();
        } catch (error) {
            console.error("Fehler beim Abrufen des Fortschritts:", error);
        }

        setTimeout(() => {
            // eslint-disable-next-line promise/prefer-await-to-then
            fetchProgress().catch((error) => console.error("Error fetching progress:", error));
        }, 3000);
    }

    /**
     * Starts the Vosk server for transcription.
     * @returns {Promise<void>}
     * @throws {Error} - Error starting transcription
     */
    // async function startTranscription(): Promise<void> {
    //     try {
    //         // Get the file path with fileManager
    //         let files: Record<string, string> = await fm.listFiles(projectName);
    //         let file: string;

    //         if (files[sessionName] === undefined) {
    //             console.error("Session nicht gefunden");
    //             return;
    //         } else {
    //             file = files[sessionName];
    //             filePath = `${projectName}/${sessionName}/${file}`;
    //         }

    //         if (file === undefined) {
    //             console.error("File nicht gefunden");
    //             return;
    //         }

    //         const myHeaders: Headers = new Headers();
    //         myHeaders.append("Content-Type", "application/json");

    //         const raw: string = JSON.stringify({
    //             file: `${projectName}/${sessionName}/${file}`
    //         });

    //         const requestOptions: RequestInit = {
    //             method: "POST",
    //             headers: myHeaders,
    //             body: raw,
    //             redirect: "follow"
    //         };

    //         await fetch(SVELTE_URL + "/api/v1/vosk", requestOptions).catch((error) => {
    //             console.error("Error in fetch:", error);
    //         });
    //     } catch (error) {
    //         console.error("Error starting transcription:", error);
    //     }
    // }

    /**
     * Fetches the progress of the transcription when the page is loaded.
     */
    onMount(async () => {
        try {
            await fetchProgress().then(() => {
                console.log("done");
                dataPromise = fetchWordData();
            });
        } catch (error) {
            console.error("Error fetching progress:", error);
        }
    });

    async function fetchWordData(): Promise<boolean> {
        // Load word data and add regions based on status
        // Loads the data when the component mounts and stores it in words
        try {
            words = await loadWordData(projectName, sessionName);
            filteredWords.set(words); // Saves data in store
            console.log("Wörter erfolgreich geladen:", words);
            return true;
        } catch (error) {
            console.error("Fehler beim Laden der Wörter:", error);
            return false;
        }
    }

    /**
     * Sets the viewButton to true.
     * This is used to show the transcription even if it is not finished.
     */
    function setViewButtonTrue(): void {
        viewButton = true;
    }

    function handleClick() {
        if ($isHover) {
            isHover.set(false); // Close the dropdown if the click is outside
        }
    }
</script>

<!-- Header -->
<div class="header">
    <h1 class="text-2xl font-bold mb-4">Projekt: {projectName} - Aufnahme: {sessionName}</h1>
</div>

<!-- Sections -->
<div
    class="section"
    on:click={handleClick}
    role="presentation"
    on:keydown={(event) => {
        if (event.key === "Escape") {
            handleClick(); // Close dropdown on Escape key
        }
    }}
>
    <!-- If file is converting -->
    {#if progress.transcription == 0 && viewButton === false}
        <div class="loader-container">
            <div class="progress-section">
                Konvertierung läuft. Transkription wird gleich gestartet.
            </div>
            <div class="loader"></div>
        </div>
        <div class="progress-section">
            Fortschritt:
            <div class="progress-bar">
                <div class="percent">{progress.conversion.toFixed(2)}%</div>
                <div class="bar" style="width: {progress.conversion}%"></div>
            </div>
        </div>

        <!-- Progress bar of transcription -->
    {:else if progress.transcription != 100 && viewButton === false}
        <div class="loader-container">
            <div class="progress-section">Transkription läuft.</div>
            <div class="loader"></div>
        </div>
        <div class="progress-section">
            Fortschritt:
            <div class="progress-bar">
                <div class="percent">{progress.transcription.toFixed(2)}%</div>
                <div class="bar" style="width: {progress.transcription}%"></div>
            </div>
        </div>

        <div class="button-container">
            <!-- Button to restart transcription -->
            <!-- TODO: This starts another Transcription progress
                without aborting the existing one -->
            <!-- <button
                class="btn-reboot"
                on:click={async () => {
                    try {
                        await startTranscription();
                    } catch (error) {
                        console.error("Error starting transcription:", error);
                    }
                }}
            >
                Neustart Transkription
            </button> -->

            <!-- Button to show AudioVisualizer etc. -->
            <button class="btn-view" on:click={() => setViewButtonTrue()}>
                Visualisierung bereits anzeigen
            </button>
        </div>
    {:else}
        {#await dataPromise}
            <div class="loader-container">
                <div class="progress-section">Loading data....</div>
                <div class="loader"></div>
            </div>
        {:then result}
            {#if result}
                <AudioVisualizer {filePath} />
                <Heatmap />
                <TextView />
            {:else}
                <div class="loader-container">
                    <div class="progress-section">Loading failed</div>
                </div>
            {/if}
        {/await}
    {/if}
</div>
{#if progress.transcription == 100 && progress.conversion == 100}
    <ErrorDetailModal {projectName} {sessionName} />
{/if}

<!-- Back button -->
<button class="btn-back" on:click={() => (window.location.href = `/${projectName}`)}>
    Zurück zur Aufnahmeübersicht
</button>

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
        border-radius: 5px;
        margin: 1rem 0;
        height: 40px;
        width: 100%;
    }
    .percent {
        height: 0;
        font-size: 1.1em;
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
    .button-container {
        display: flex;
        justify-content: end;
        margin-top: 1rem;
    }
    /* .btn-reboot {
        background-color: #f97316;
        color: white;
        font-weight: bold;
        padding: 0.5rem;
        margin: 1rem 0;
        margin-right: 1rem;
        border-radius: 4px;
    }
    .btn-reboot:hover {
        background-color: #c2410c;
    } */
    .btn-view {
        background-color: #f97316;
        color: white;
        font-weight: bold;
        padding: 0.5rem;
        margin: 1rem 0;
        border-radius: 4px;
    }
    .btn-view:hover {
        background-color: #c2410c;
    }

    .loader-container {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
    }

    .loader {
        border: 4px solid #f3f3f3;
        border-top: 4px solid #f97316;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        animation: spin 1s linear infinite;
        display: inline-block;
    }

    @keyframes spin {
        0% {
            transform: rotate(0deg);
        }
        100% {
            transform: rotate(360deg);
        }
    }
</style>
