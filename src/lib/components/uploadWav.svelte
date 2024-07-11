<script lang="ts">
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import { writable } from "svelte/store";
    import { createEventDispatcher } from "svelte";
    import { SVELTE_URL } from "$lib/environment";

    export let projectName: string;
    export let sessionName: string;

    // File to be uploaded
    let file: File;

    // Loading state for file upload
    let isLoading = writable(false);

    // Store for selected file name
    let selectedFileName = writable<string | null>(null);

    // Event dispatcher for "uploadComplete"
    const dispatch = createEventDispatcher();

    /**
     * Initializes file manager on component mount.
     */
    onMount(async () => {
        try {
            await fm.init();
        } catch (error) {
            console.error("Error initializing file manager:", error);
        }
    });

    /**
     * Starts the Vosk server for transcription.
     */
    async function startTranscription(): Promise<void> {
        try {
            const myHeaders = new Headers();
            myHeaders.append("Content-Type", "application/json");

            const raw = JSON.stringify({
                file: `${projectName}/${sessionName}/${file.name}`
            });

            const requestOptions = {
                method: "POST",
                headers: myHeaders,
                body: raw,
                redirect: "follow"
            };

            fetch(SVELTE_URL + "/api/v1/vosk", requestOptions)
                .then((response) => response.text())
                .then((result) => console.log(result))
                .catch((error) => console.error(error));
        } catch (error) {
            console.error("Error starting transcription:", error);
        }
    }

    /**
     * Handles the drop event to upload a file.
     * @param event - The drop event.
     */
    function handleDrop(event: DragEvent): void {
        event.preventDefault();
        const dt = event.dataTransfer;
        if (dt && dt.files.length > 0) {
            file = dt.files[0];
            selectedFileName.set(file.name);
        }
    }

    /**
     * Prevents the default behavior for drag over event.
     * @param event - The drag over event.
     */
    function handleDragOver(event: DragEvent): void {
        event.preventDefault();
    }

    /**
     * Handles the change event for file input.
     * @param event - The change event.
     */
    function handleFileChange(event: Event): void {
        const input = event.target as HTMLInputElement;
        if (input.files && input.files.length > 0) {
            file = input.files[0];
            selectedFileName.set(file.name);
        }
    }

    /**
     * Uploads the selected file to the server.
     */
    async function uploadFile(): Promise<void> {
        const formData = new FormData();
        formData.append("file", file);

        // Check if session name is set
        if (!sessionName || sessionName === "") {
            alert("Bitte geben Sie einen Namen für den Aufnahmetag ein.");
            return;
        }

        // Check if file is set
        if (!file) {
            alert("Bitte eine Aufnahme auswählen.");
            return;
        }

        // Check file size
        if (file.size > 2000000000) {
            alert("Aufnahme ist zu groß. Maximale Größe: 2 GB.");
            return;
        }

        // Check if session name already exists
        let allProjectFiles;
        try {
            allProjectFiles = await fm.listFiles(projectName);
        } catch (error) {
            console.error("Error listing project files:", error);
            alert("Fehler beim Überprüfen des Aufnahmetagsnamens.");
            return;
        }

        if (allProjectFiles[sessionName]) {
            alert("Aufnahmetag existiert bereits. Bitte geben Sie einen anderen Namen ein.");
            return;
        }

        // Check if the file is a wav file
        if (file.type !== "audio/wav" && file.type !== "audio/x-wav") {
            alert("Bitte wählen Sie eine .wav-Datei aus.");
            return;
        }

        // Upload the file
        try {
            isLoading.set(true);
            await fm.addFile(projectName, sessionName, file);
            alert("Aufnhame erfolgreich hochgeladen.");
        } catch (error) {
            console.error("Error:", error);
            alert("Fehler beim Hochladen der Aufnahme.");
        } finally {
            isLoading.set(false);
            dispatch("uploadComplete");
        }

        // Start transcription
        await startTranscription().catch((error) => {
            console.error("Error starting transcription:", error);
        });

        // Reset file input
        const input = document.querySelector("input[type=file]")!;
        input.value = "";
        file = null;
        selectedFileName.set(null);
    }
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
{#if $selectedFileName}
    <div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
        <p>Ausgewählte Aufnahme: {$selectedFileName}</p>
    </div>
{:else}
    <div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
        <p>Ziehen Sie die Aufnahme (.wav) oder</p>
    </div>
{/if}

{#if $isLoading}
    <p class="loading">Lädt...</p>
{/if}

<input type="file" accept=".wav" on:change={handleFileChange} />
<button on:click={uploadFile} class="upload-button">Hochladen</button>

<style>
    .drop-area {
        border: 2px dashed #ccc;
        padding: 20px;
        text-align: center;
    }
    .upload-button {
        background-color: #f97316;
        color: white;
        font-weight: bold;
        padding: 0.5rem;
        margin: 1rem 0;
        border-radius: 4px;
    }
    .upload-button:hover {
        background-color: #c2410c;
    }
    .loading {
        color: #f97316;
        font-weight: bold;
    }
</style>
