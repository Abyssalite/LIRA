<script lang="ts">
    import FileList from "$lib/components/fileList.svelte";
    import UploadWav from "$lib/components/uploadWav.svelte";
    import { page } from "$app/stores";
    import * as fm from "$lib/fileManagerBrowser";
    import { writable } from "svelte/store";
    import { SVELTE_URL } from "$lib/environment";
    import { showWarningToast } from "$lib/toasts";
    import { Label } from "$lib/components/ui/shadcn-plugin/label";
    import * as RadioGroup from "$lib/components/ui/radio-group";
    import { audioErrorsData } from "$lib/dataStore";

    // Reactive assignment to get the project name from the URL parameters
    $: projectName = $page.params.project_name;

    // Session name for the recording day
    let sessionName = "";

    // State for method selection
    let selectedMethod: string | undefined = undefined;

    // Flag to trigger file list update
    let update = false;

    // Upload progress
    let uploadProgress = writable(0);

    let isUploadComplete = writable(false);

    /**
     * Triggers an update to refresh the file list and sets upload status to complete.
     */
    function triggerUpdate(): void {
        update = true;
        isUploadComplete.set(true);
    }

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

            const myHeaders = new Headers();
            myHeaders.append("Content-Type", "application/json");

            // JSON-Daten für die Transkription vorbereiten
            const raw = JSON.stringify({
                file: `${projectName}/${sessionName}/${file}`
            });

            // Transkriptions-Request senden
            const transcriptionResponse = await fetch(SVELTE_URL + "/api/v1/vosk", {
                method: "POST",
                headers: myHeaders,
                body: raw
            });

            if (!transcriptionResponse.ok) {
                throw new Error("Failed to start transcription");
            }

            console.log("Transcription started successfully.");

            // Audiomistakes laden und speichern
            const mistakesResponse = await fetch(
                `${SVELTE_URL}/api/v1/audio-errors?file=
                ${encodeURIComponent(`${projectName}/${sessionName}/${file}`)}`
            );

            if (!mistakesResponse.ok) {
                throw new Error("Failed to fetch audio mistakes");
            }

            const mistakesData = await mistakesResponse.json();
            console.log("Loaded audio mistakes:", mistakesData);

            // Speichere die Mistakes-Daten in deinem Store (falls benötigt)
            audioErrorsData.set(mistakesData);

            console.log("Audio mistakes stored successfully.");
        } catch (error) {
            console.error("Error during transcription process:", error);
            throw error; // Fehler weiterwerfen für die Button-Fehlerbehandlung
        }
    }

    // Function to check if the input length is 100 or more
    $: if (sessionName.length >= 100) {
        showWarningToast("You have reached a limit of 100.");
    }
</script>

<div class="container">
    <div class="header">
        <h1 class="text-2xl font-bold mb-4">Audioupload für {projectName} / {sessionName}</h1>
    </div>

    {#if projectName}
        <!-- Eingabe für den Sessionnamen -->
        <div class="section">
            <div class="input-group">
                <label for="sessionName">Name des Aufnahmetages:</label>
                <input
                    type="text"
                    id="sessionName"
                    bind:value={sessionName}
                    placeholder="Aufnahmetag"
                    maxlength="100"
                />
            </div>
        </div>

        <!-- Liste hochgeladener Dateien -->
        <div class="section">
            <h2 class="text-xl font-semibold">Hochgeladene Datei</h2>
            <FileList {projectName} {sessionName} {update} />
        </div>

        <!-- Upload-Bereich -->
        <div class="section">
            <h2 class="text-xl font-semibold">Aufnahme hochladen (max 2 GB)</h2>
            <div class="py-5">
                <!-- Auswahl der Methode -->
                <RadioGroup.Root bind:value={selectedMethod}>
                    <div class="flex items-center space-x-2">
                        <RadioGroup.Item value="berlin" id="berlin" />
                        <Label for="berlin">Berliner Methode</Label>
                    </div>
                    <div class="flex items-center space-x-2">
                        <RadioGroup.Item value="leipzig" id="leipzig" />
                        <Label for="leipzig">Leipziger Methode</Label>
                    </div>
                </RadioGroup.Root>
            </div>

            {#if selectedMethod}
                <!-- UploadWav Komponente -->
                <UploadWav
                    {projectName}
                    {sessionName}
                    on:progress={(e) => uploadProgress.set(e.detail.progress)}
                    on:uploadComplete={triggerUpdate}
                    method={selectedMethod}
                />
                {#if $uploadProgress > 0}
                    <div class="progress-section">
                        <div class="progress-bar">
                            <div class="bar" style="width: {$uploadProgress}%"></div>
                        </div>
                        <p>Hochladen: {$uploadProgress.toFixed(0)}%</p>
                    </div>
                {/if}
            {:else}
                <p>Bitte wählen Sie eine Methode aus</p>
            {/if}
        </div>
    {:else}
        <p>Projektname nicht gefunden</p>
    {/if}

    <!-- Buttons -->
    <div class="button-container">
        <!-- Back to audios button -->
        <button
            class="btn-back"
            on:click={async () => {
                try {
                    window.location.href = `/${projectName}`;
                    await startTranscription();
                } catch (error) {
                    console.error("Error starting transcription:", error);
                }
            }}
        >
            Zurück zur Aufnahmeübersicht
        </button>

        <!-- Start transcription button -->
        <button
            class="btn-start"
            on:click={async () => {
                try {
                    window.location.href = `/${projectName}/${sessionName}`;
                    await startTranscription();
                } catch (error) {
                    console.error("Error starting transcription:", error);
                }
            }}
            disabled={$isUploadComplete === false}
        >
            Zur Visualisierung
        </button>
    </div>
</div>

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
    .section h2 {
        margin-top: 0;
    }
    .input-group {
        margin-bottom: 1rem;
    }
    .input-group label {
        display: block;
        font-weight: bold;
        margin-bottom: 0.5rem;
    }
    .input-group input {
        width: 100%;
        padding: 0.5rem;
        border: 1px solid #e5e7eb;
        border-radius: 0.25rem;
    }
    .progress-section {
        margin-top: 1rem;
        text-align: center;
    }
    .progress-bar {
        width: 100%;
        height: 20px;
        background-color: #e0e0e0;
        border-radius: 10px;
        overflow: hidden;
        margin: 1rem 0;
    }
    .bar {
        height: 100%;
        background-color: #f97316;
        transition: width 0.4s ease;
    }
    .button-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 1rem;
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
    .btn-start {
        background-color: #f97316;
        color: white;
        font-weight: bold;
        padding: 0.5rem;
        border-radius: 4px;
    }
    .btn-start:disabled {
        background-color: #ccc;
        cursor: not-allowed;
    }
    .btn-start:hover:enabled {
        background-color: #c2410c;
    }
</style>
