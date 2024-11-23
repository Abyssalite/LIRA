<script lang="ts">
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import { writable } from "svelte/store";
    import { createEventDispatcher } from "svelte";
    import { showSuccessToast, showErrorToast, showWarningToast, showInfoToast } from "../toasts";

    // Exported properties
    export let projectName: string;
    export let sessionName: string;

    // File to be uploaded
    let file: File;

    // Reactive variables
    let selectedMethod: string | null = null; // Tracks selected method
    let isLeipzig = false;
    let isBerlin = false;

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
     * Handles radio button selection and sets boolean flags.
     * @param method - Selected method.
     */
    function handleRadioChange(method: string): void {
        selectedMethod = method;
        isLeipzig = method === "leipzig";
        isBerlin = method === "berlin";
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
     * Performs various checks before uploading,
     * such as file type, file size, and session name uniqueness.
     * @returns {Promise<void>} - A promise that resolves when the file is uploaded.
     * @throws {Error} - An error if the file cannot be uploaded.
     * @fires isLoading
     * @fires alert
     */
    async function uploadFile(): Promise<void> {
        const formData = new FormData();
        formData.append("file", file);

        // Check if session name is set
        if (!sessionName || sessionName === "") {
            showWarningToast("Bitte geben Sie einen Namen für den Aufnahmetag ein.");
            return;
        }

        // Validate method selection
        if (!selectedMethod) {
            showWarningToast("Bitte wählen Sie eine Methode aus (Berliner oder Leipziger).");
            return;
        }

        // Check if file is set
        if (!file) {
            showWarningToast("Bitte eine Aufnahme auswählen.");
            return;
        }

        // Check file size
        if (file.size > 2000000000) {
            showWarningToast("Aufnahme ist zu groß. Maximale Größe: 2 GB.");
            return;
        }

        // Check if session name already exists
        let allProjectFiles;
        try {
            allProjectFiles = await fm.listFiles(projectName);
        } catch (error) {
            console.error("Error listing project files:", error);
            showErrorToast("Fehler beim Überprüfen des Aufnahmetagsnamens.");
            return;
        }
        if (allProjectFiles[sessionName]) {
            showInfoToast(
                "Aufnahmetag existiert bereits. Bitte geben Sie einen anderen Namen ein."
            );
            return;
        }

        // Validate file type
        const allowedFileTypes = isLeipzig
            ? ["audio/mp3", "audio/wav"]
            : isBerlin
              ? ["audio/wav"]
              : [];
        if (!allowedFileTypes.includes(file.type)) {
            showWarningToast(
                `Ungültiger Dateityp. Erlaubte Dateitypen: ${allowedFileTypes.join(", ")}`
            );
            return;
        }

        // Upload the file
        try {
            isLoading.set(true);
            await fm.addFile(projectName, sessionName, file);
            showSuccessToast("Aufnahme erfolgreich hochgeladen.");
        } catch (error) {
            console.error("Error:", error);
            showErrorToast("Fehler beim Hochladen der Aufnahme.");
        } finally {
            isLoading.set(false);
            dispatch("uploadComplete");
        }

        // Reset file input
        const input = document.querySelector("input[type=file]")!;
        input.value = "";
        file = null;
        selectedFileName.set(null);
    }
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
{#if $selectedFileName}
    <!-- Displays drop area with selected file -->
    <div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
        <p>Ausgewählte Aufnahme: {$selectedFileName}</p>
    </div>
{:else}
    <!-- Displays drop area without selected file -->
    <div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
        <p>Ziehen Sie die Aufnahme oder</p>
    </div>
{/if}

<!-- Displays loader animation while uploading -->
{#if $isLoading}
    <div class="loader-container">
        <p class="loading">Lädt...</p>
        <div class="loader"></div>
    </div>
{/if}

<div class="button-container">
    <!-- File input -->
    <input type="file" accept=".wav, .mp3 " on:change={handleFileChange} />
    <div class="upload-button-container">
        <!-- Upload button -->
        <button on:click={uploadFile} class="upload-button">Hochladen</button>
    </div>
</div>

<style>
    .drop-area {
        border: 2px dashed #ccc;
        padding: 20px;
        text-align: center;
    }

    .button-container {
        display: flex;
        margin-top: 1rem;
    }

    .upload-button-container {
        margin-left: auto;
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

    .loader-container {
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 1rem 0;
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
