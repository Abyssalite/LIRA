<!-- HAUPTSEITE -->
<script lang="ts">
    export let data;
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { page } from "$app/stores";
    import { SVELTE_URL } from "$lib/environment.js";
    import { isHover } from "$lib/errorHoverStore";
    import { isReady } from "$lib/dataStore";

    import AudioVisualizer from "$lib/components/AudioVisualizer.svelte";
    import TextView from "$lib/components/TextView.svelte";
    import ErrorDetailModal from "$lib/components/HoverErrorMarkers/errorDetailModal.svelte";

    let projectName = $page.params.project_name;
    let sessionName = $page.params.audio_id;
    let filePath: string;
    let file: string;
    let projectExists = data.project?.exists ?? false;
    let fileExists = data.project?.files?.[data.files] !== undefined;

    let progress = {
        conversion: 0,
        transcription: 0
    };
    let viewButton = false;
    let fetchingProgressFinished = false;

    async function fetchProgress(): Promise<void> {
        let files: Record<string, string> = await fm.listFiles(projectName);

        if (files[sessionName] === undefined) {
            console.error("Session nicht gefunden");
            return;
        } else {
            file = files[sessionName] + "";
            filePath = `${projectName}/${sessionName}/`;
        }

        try {
            const response = await fetch(
                SVELTE_URL + `/api/v1/vosk?file=${projectName}/${sessionName}/${file}`
            );
            progress = await response.json();
            if (Number(progress.conversion) === 100 && Number(progress.transcription) === 100) {
                fetchingProgressFinished = true;
                return;
            }
        } catch (error) {
            console.error("Fehler beim Abrufen des Fortschritts:", error);
        }
        setTimeout(() => {
            void (async () => {
                try {
                    await fetchProgress();
                } catch (error) {
                    console.error("Error fetching progress:", error);
                }
            })();
        }, 2000);
    }

    onMount(async () => {
        if (projectExists && fileExists) {
            if (!fetchingProgressFinished) {
                try {
                    await fetchProgress();
                } catch (error) {
                    console.error("Error fetching progress:", error);
                }
            }
        }
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                event.preventDefault();
                handleClick();
            }
        });
    });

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

{#if !projectExists || !fileExists}
    <!-- Nachricht, wenn Projekt oder Session nicht gefunden wird -->
    <div class="container">
        <div class="header">
            <h1 class="text-2xl font-bold mb-4">
                Projekt oder der gewählte Aufnahme-Tag existiert nicht!
            </h1>
            <button class="btn-back" on:click={() => (window.location.href = `/${projectName}`)}>
                Zurück zur Aufnahmeübersicht
            </button>
        </div>
    </div>
{:else}
    <div on:click={handleClick} role="presentation">
        <!-- Header -->
        <div class="header">
            <h1 class="text-2xl font-bold mb-4">
                Projekt: {projectName} - Aufnahme: {sessionName}
            </h1>
        </div>

        <!-- Sections -->
        <div class="section">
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
                <!-- Waiting all data to load before show page -->
                <AudioVisualizer {filePath} {file} />
                {#if $isReady || viewButton}
                    <TextView />
                {/if}
            {/if}
        </div>
        <ErrorDetailModal {projectName} {sessionName} />

        <!-- Back button -->
        <button class="btn-back" on:click={() => (window.location.href = `/${projectName}`)}>
            Zurück zur Aufnahmeübersicht
        </button>
    </div>
{/if}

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
