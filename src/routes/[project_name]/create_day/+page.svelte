<script lang="ts">
    import FileList from "$lib/components/fileList.svelte";
    import Upload from "$lib/components/uploadWav.svelte";
    import { page } from "$app/stores";
    import { writable } from "svelte/store";
    import * as fm from "$lib/fileManagerBrowser";
    import { SVELTE_URL } from "$lib/environment";
    import { showWarningToast } from "$lib/toasts";

    // Reactive assignment to get the project name from the URL parameters
    $: projectName = $page.params.project_name;

    // Session name for the recording day
    let sessionName = "";

    // Flag to trigger file list update
    let update = false;

    // Store to track if the upload is complete
    let isUploadComplete = writable(false);
    let uploadProgress = writable(0);
    let isUploading = writable(false);

    /**
     * Uploads a file and updates the progress bar.
     *
     * @param {FormData} formData - The form data containing the file to upload.
     * @param {string} uploadUrl - The endpoint URL for uploading the file.
     */
    async function uploadFile(formData: FormData, uploadUrl: string): Promise<void> {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", uploadUrl);

        // Monitor the upload progress
        xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
                const percentComplete = (event.loaded / event.total) * 100;
                uploadProgress.set(percentComplete);
            }
        };

        xhr.onload = () => {
            if (xhr.status === 200) {
                console.log("Upload successful:", xhr.responseText);
                isUploading.set(false);
                isUploadComplete.set(true);
                triggerUpdate();
            } else {
                console.error("Upload failed:", xhr.statusText);
                isUploading.set(false);
            }
        };

        xhr.onerror = () => {
            console.error("Error during upload.");
            isUploading.set(false);
        };

        isUploading.set(true);
        uploadProgress.set(0);
        xhr.send(formData);
    }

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
                body: raw,
                redirect: "follow" as RequestRedirect // Typkorrektur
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
        showWarningToast("Maximales Zeichenlimit von 100 überschritten!");
    }
</script>

<div class="container">
    <!-- Header -->
    <div class="header">
        <h1 class="text-2xl font-bold mb-4">Audioupload für {projectName} / {sessionName}</h1>
    </div>

    <!-- Sections -->
    {#if projectName}
        <!-- Insert session name -->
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

        <!-- File List -->
        <div class="section">
            <h2 class="text-xl font-semibold">Hochgeladene Datei</h2>
            <FileList {projectName} {sessionName} {update} />
        </div>

        <!-- Upload Section -->
        <div class="section">
            <h2 class="text-xl font-semibold">Aufnahme hochladen (max 2 GB)</h2>
            <div class="upload-container">
                <!-- Progress Bar -->
                {#if $isUploading}
                    <div class="progress-section">
                        <div class="progress-bar">
                            <div class="bar" style="width: {$uploadProgress}%"></div>
                        </div>
                        <p>Uploading: {$uploadProgress.toFixed(0)}%</p>
                    </div>
                {/if}

                <!-- File Input -->
                <input
                    type="file"
                    id="fileUpload"
                    on:change={async (event) => {
                        const fileInput = event.target as HTMLInputElement | null;
                        if (!fileInput?.files || fileInput.files.length === 0) {
                            console.error("No files selected or input is invalid");
                            return;
                        }

                        const file = fileInput.files[0];
                        if (file) {
                            const formData = new FormData();
                            formData.append("file", file);

                            await uploadFile(
                                formData,
                                `/api/v1/upload?projectDir=${projectName}&session=${sessionName}`
                            );
                        }
                    }}
                />

                <!-- Upload Button -->
                <button
                    class="btn-upload"
                    on:click={() => {
                        const fileInput = document.getElementById("fileUpload") as HTMLInputElement;
                        if (fileInput) {
                            fileInput.click();
                        }
                    }}
                >
                    Datei hochladen
                </button>
            </div>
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
        background-color: #4caf50;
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

    .btn-upload {
        background-color: #4caf50;
        color: white;
        font-weight: bold;
        padding: 0.5rem 1rem;
        border-radius: 4px;
        cursor: pointer;
        border: none;
        margin-top: 1rem;
    }
    .btn-upload:hover {
        background-color: #45a049;
    }
    .btn-upload:disabled {
        background-color: #ccc;
        cursor: not-allowed;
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
