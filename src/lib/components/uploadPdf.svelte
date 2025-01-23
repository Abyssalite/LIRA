<!--
 * This Svelte @component allows users to upload a PDF file for a specific project.
 * It includes drag-and-drop functionality, file input, and various checks before uploading the file.
 * The component also displays a loading animation during the upload process.
 *
 * Props:
 * - `projectName` (string): The name of the project.
 * - `publisher` (string): The publisher of the project.
 * - `speaker` (string): The speaker associated with the project.
 *
 * Stores:
 * - `isLoading` (writable<boolean>): Indicates whether the file is being uploaded.
 * - `selectedFileName` (writable<string | null>): Stores the name of the selected file.
 *
 * Events:
 * - `projectUploadComplete`: Dispatched when the file upload is complete.
 *
 * Functions:
 * - `handleDrop(event: DragEvent)`: Handles the drop event to upload a file.
 * - `handleDragOver(event: DragEvent)`: Prevents the default behavior for drag over event.
 * - `handleFileChange(event: Event)`: Handles the change event for file input.
 * - `uploadFile(): Promise<void>`: Uploads the selected file to the server.
 *
 * Lifecycle:
 * - `onMount`: Initializes the file manager on component mount.
 *
 * Styles:
 * - `.drop-area`: Styles for the drop area.
 * - `.button-container`: Styles for the button container.
 * - `.upload-button-container`: Styles for the upload button container.
 * - `.upload-button`: Styles for the upload button.
 * - `.loading`: Styles for the loading text.
 * - `.loader-container`: Styles for the loader container.
 * - `.loader`: Styles for the loader animation.
 * - `@keyframes spin`: Keyframes for the loader animation.
-->

<script lang="ts">
    import { SVELTE_URL } from "$lib/environment";
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import { writable } from "svelte/store";
    import { createEventDispatcher } from "svelte";
    import { showSuccessToast, showErrorToast, showWarningToast, showInfoToast } from "../toasts";

    // Exported properties
    export let projectName: string;
    export let publisher: string;
    export let speaker: string;

    // File to be uploaded
    let file: File | null;

    // Loading state for file upload
    let isLoading = writable(false);

    // Store for selected file name
    let selectedFileName = writable<string | null>(null);

    // Event dispatcher for "projectUploadComplete"
    const dispatch = createEventDispatcher();

    /**
     * Initializes the file manager on component mount.
     */
    onMount(async () => {
        try {
            await fm.init();
        } catch (error) {
            console.error("Error initializing file manager:", error);
        }
    });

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
     * Performs various checks before uploading the file.
     * @returns {Promise<void>} - A promise that resolves when the file is uploaded.
     * @throws {Error} - An error if the file cannot be uploaded.
     * @fires alert
     */
    async function uploadFile(): Promise<void> {
        const formData = new FormData();
        if (file) {
            formData.append("file", file);
        } else {
            return; // Exit the function if file is null
        }
        // Check if project name is set
        if (!projectName || projectName === "") {
            showWarningToast("Bitte geben Sie einen Projektnamen ein.");
            return;
        }

        // Check if file is set
        if (!file) {
            showWarningToast("Bitte ein Manuskript auswählen.");
            return;
        }

        // Check file size
        if (file.size > 2000000000) {
            showWarningToast("Das Manuskript darf maximal 2 GB groß sein.");
            return;
        }

        // Check if a manuscript file is already uploaded
        let allProjectFiles;
        try {
            allProjectFiles = await fm.listFiles(projectName);
        } catch (error) {
            console.error("Error listing files:", error);
            showErrorToast("Fehler beim Auflisten der Dateien.");
            return;
        }
        if (allProjectFiles.manuscript > 0 || allProjectFiles.manuscript !== undefined) {
            showInfoToast(
                "Ein Manuskript wurde bereits hochgeladen oder das Projekt existiert bereits."
            );

            return;
        }

        // Check if the file is a PDF
        if (file.type !== "application/pdf") {
            showWarningToast("Bitte wählen Sie eine PDF-Datei aus.");
            return;
        }

        // Upload file
        try {
            isLoading.set(true);
            console.log("!1");
            await fm.createProject(projectName);
            console.log("!2");

            await fm.addMetaData(projectName, "publisher", publisher);
            console.log("!3");

            await fm.addMetaData(projectName, "speaker", speaker);
            console.log("!4");

            await fm.addFile(projectName, "manuscript", file);
            let formData = new FormData();
            formData.append("file", file);
            formData.append("projectName", projectName);

            console.log("Converting manuscript...");
            // TODO gleiches Problem wie bei der Projektliste usw. mit setTimeout und fetch
            setTimeout(() => {
                // eslint-disable-next-line @typescript-eslint/no-floating-promises
                fetch(SVELTE_URL + "/api/v1/extract-pdf", {
                    method: "POST",
                    body: formData
                });
            }, 0);
            console.log("Manuskript erfolgreich konvertiert.");

            showSuccessToast("Manuskript erfolgreich hochgeladen.");
        } catch (error) {
            console.error("Error:", error);
            showErrorToast("Fehler beim Hochladen des Manuskripts.");
        } finally {
            isLoading.set(false);
            dispatch("projectUploadComplete");
        }

        // Reset file input
        const input = document.querySelector("input[type=file]");
        if (input instanceof HTMLInputElement) {
            input.value = "";
            file = null;
            selectedFileName.set(null);
        }
    }
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
{#if $selectedFileName}
    <!-- Displays drop area with selected file -->
    <div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
        <p>Ausgewähltes Manuskript : {$selectedFileName}</p>
    </div>
{:else}
    <!-- Displays drop area without selected file -->
    <div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
        <p>Ziehen Sie das Manuskript (.pdf) oder</p>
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
    <input type="file" accept=".pdf " on:change={handleFileChange} />
    <div class="upload-button-container">
        <!-- Upload button -->
        <button on:click={uploadFile} class="upload-button">Projekt erstellen</button>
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
