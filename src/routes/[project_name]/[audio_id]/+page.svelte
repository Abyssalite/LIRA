<!-- HAUPTSEITE -->
<script lang="ts">
    export let data;
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { page } from "$app/stores";
    import { SVELTE_URL } from "$lib/environment.js";
    import { hoverTuple } from "$lib/stores/errorHoverStore.js";
    import { isReady } from "$lib/stores/dataStore.js";
    import { loadAudioErrors } from "$lib/stores/audioStore";
    import { writable } from "svelte/store";

    import AudioVisualizer from "$lib/components/AudioVisualizer.svelte";
    import TextView from "$lib/components/TextView.svelte";
    import ErrorDetailModal from "$lib/components/HoverErrorMarkers/errorDetailModal.svelte";
    import { log } from "console";

    let projectName = $page.params.project_name;
    let sessionName = $page.params.audio_id;
    let filePath: string;
    let file: string;
    let projectExists = data.project?.exists ?? false;
    let fileExists = data.project?.files?.[data.files] !== undefined;
    let comparatorExists = { success: false };
    let isTranscriptionInProgress = writable(false);


    async function checkComparator() {
        const result = await fm.checkFile(projectName, sessionName, "comparator.json");
        comparatorExists = { success: result.success };

        console.log("Comparator da?: " + comparatorExists.success);
    }

    checkComparator();

        /**
     * Starts the Vosk server for transcription.
     * @returns {Promise<void>}
     * @throws {Error} - Error starting transcription
     */
     async function startTranscription(): Promise<void> {
        console.log(`SVELTE_URL create_day: ${SVELTE_URL}`);
        if (!projectName || !sessionName) {
            throw new Error("Project name or session name is missing");
        }

        try {
            const files = await fm.listFiles(projectName);
            const file = files[sessionName];
            if (!file) {
                throw new Error("No file found for the session");
            }

            // Transkriptions-Request senden
            const transcriptionResponse = await fetch(`${SVELTE_URL}/api/v1/vosk`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    file: `${projectName}/${sessionName}/${file}`
                })
            });

            if (!transcriptionResponse.ok) {
                throw new Error("Failed to start transcription");
            }

            console.log("Transcription started successfully.");
            await loadAudioErrors(`${projectName}/${sessionName}`, file);
        } catch (error) {
            console.error("Error during transcription process:", error);
            throw error; // Fehler weiterwerfen für die Button-Fehlerbehandlung
        }
    }

    let progress = {
        conversion: 0,
        transcription: 0
    };
    let fetchingProgressFinished = false;

    async function fetchProgress(): Promise<void> {
        let files: Record<string, string> = await fm.listFiles(projectName);

        if (files[sessionName] === undefined) {
            console.error("Session nicht gefunden");
            return;
        } else {
            file = files[sessionName][0] + "";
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
                closeModal();
            }
        });
    });

    function closeModal() {
        hoverTuple.update(([, , wordObj]) => [false, { x: 0, y: 0 }, wordObj]);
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
{:else if !comparatorExists}
    <!-- Neustart der Transkription-->
    <!-- Buttons -->
    <div class="button-container">
        <!-- Back to audios button -->
        <button
            class="btn-back"
            on:click={async () => {
                $isTranscriptionInProgress = true;
                try {
                    await startTranscription();
                } catch (error) {
                    console.log(error);
                }
                window.location.href = `/${projectName}`;
            }}
            disabled={$isTranscriptionInProgress}
        >
            {#if $isTranscriptionInProgress}
                Transkription startet..
            {:else}
                Zurück zur Aufnahmeübersicht
            {/if}
        </button>

        <!-- Start transcription button -->
        <button
            class="btn-start"
            on:click={async () => {
                $isTranscriptionInProgress = true;
                try {
                    await startTranscription();
                } catch (error) {
                    console.log(error);
                }
                window.location.href = `/${projectName}/${sessionName}`;
            }}
            disabled={$isTranscriptionInProgress === false}
        >
            {#if $isTranscriptionInProgress}
                Transkription startet..
            {:else}
                Zur Visualisierung
            {/if}
        </button>
    </div>

{:else}
    <!-- Header -->
    <div class="header" on:mouseenter={closeModal} role="presentation">
        <h1 class="text-2xl font-bold mb-4">Projekt: {projectName} - Aufnahme: {sessionName}</h1>
    </div>

    <!-- Sections -->
    <div class="section" on:mouseenter={closeModal} role="presentation">
        <!-- If file is converting -->
        {#if progress.transcription == 0}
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
        {:else if progress.transcription != 100}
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
            </div>
        {:else}
            <!-- Waiting all data to load before show page -->
            <AudioVisualizer {filePath} {file} {projectName} {sessionName} />
            {#if $isReady}
                <TextView />
            {/if}
        {/if}
    </div>
    <ErrorDetailModal {filePath} />

    <!-- Back button -->
    <button class="btn-back" on:click={() => (window.location.href = `/${projectName}`)}>
        Zurück zur Aufnahmeübersicht
    </button>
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
