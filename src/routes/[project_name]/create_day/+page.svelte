<script lang="ts">
    import FileList from "$lib/components/fileList.svelte";
    import UploadWav from "$lib/components/uploadWav.svelte";
    import { page } from "$app/stores";
    import * as fm from "$lib/fileManagerBrowser";
    import { writable } from "svelte/store";
    import { SVELTE_URL } from "$lib/environment";
    import { showErrorToast, showWarningToast } from "$lib/toasts";
    import { onMount } from "svelte";
    //import { Label } from "$lib/components/ui/shadcn-plugin/label";
    //import * as RadioGroup from "$lib/components/ui/radio-group";

    // Reactive assignment to get the project name from the URL parameters
    $: projectName = $page.params.project_name;

    // Session name for the recording day
    let sessionName = "";

    // State for method selection
    let selectedMethod = writable<string | null>(null);

    // Flag to trigger file list update
    let update = false;

    // Upload progress
    let uploadProgress = writable(0);

    let isUploadComplete = writable(false);

    /**
     * Fetch method data on component mount.
     */
    onMount(async () => {
        const projectNameFromUrl = $page.params.project_name;
        projectName = projectNameFromUrl;

        if (projectName) {
            try {
                const response = await fetch(
                    `/api/v1/fileManager/getProjectSettings?name=${projectName}`
                );
                if (response.ok) {
                    const data = await response.json();
                    selectedMethod.set(data.selectedMethod);
                } else {
                    console.error("Error fetching method data:", response.statusText);
                }
            } catch (error) {
                console.error("Error fetching method data:", error);
                showErrorToast("Failed to fetch method type.");
            }
        }
    });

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
        let files = await fm.listFiles(projectName);
        let file = files[sessionName];
        console.log("files", files);
        console.log("file", file);

        try {
            const myHeaders = new Headers();
            myHeaders.append("Content-Type", "application/json");

            const raw = JSON.stringify({
                file: `${projectName}/${sessionName}/${file}`
            });

            const requestOptions: RequestInit = {
                method: "POST",
                headers: myHeaders,
                body: raw
            };

            await fetch(SVELTE_URL + "/api/v1/vosk", requestOptions).catch((error) => {
                console.error("Error in fetch:", error);
            });
        } catch (error) {
            console.error("Error starting transcription:", error);
        }
    }

    // Function to check if the input length is 100 or more
    $: if (sessionName.length >= 100) {
        showWarningToast("You have reached a limit of 100");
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
                <!--<div class="flex items-center space-x-2">
                        <RadioGroup.Root bind:value={selectedMethod}>
                        <RadioGroup.Item value="berlin" id="berlin" />
                        <Label for="berlin">Berliner Methode</Label>
                    </div>
                    <div class="flex items-center space-x-2">
                        <RadioGroup.Item value="leipzig" id="leipzig" />
                        <Label for="leipzig">Leipziger Methode</Label>
                    </div>
                </RadioGroup.Root> -->
                {selectedMethod}
            </div>

            <!-- UploadWav Komponente -->
            <UploadWav
                {projectName}
                {sessionName}
                on:progress={(e) => uploadProgress.set(e.detail.progress)}
                on:uploadComplete={triggerUpdate}
                method={$selectedMethod ?? "leipzig"}
            />
            {#if $uploadProgress > 0}
                <div class="progress-section">
                    <div class="progress-bar">
                        <div class="bar" style="width: {$uploadProgress}%"></div>
                    </div>
                    <p>Uploading: {$uploadProgress.toFixed(0)}%</p>
                </div>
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
