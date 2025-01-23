<!--
 * This Svelte @component handles the upload of WAV files to a server.
 * 
 * Props:
 * - `projectName` (string): The name of the project.
 * - `sessionName` (string): The name of the session.
 * 
 * Reactive Stores:
 * - `isLoading (writable<boolean>)`: Indicates if a file is being uploaded.
 * - `progress (writable<number>)`: The upload progress percentage.
 * - `selectedFileName (writable<string | null>)`: The name of the selected file.
 * 
 * Events:
 * - `progress`: Dispatched during file upload to indicate progress.
 * - `uploadComplete`: Dispatched when the file upload is complete.
 * 
 * Functions:
 * - `handleDrop(event: DragEvent)`: Handles file drop into the drop area.
 * - `handleDragOver(event: DragEvent)`: Prevents the default behavior for drag over event.
 * - `handleFileChange(event: Event)`: Handles file selection via the file input.
 * - `uploadFile()`: Uploads the selected file to the server.
 * 
 * Lifecycle:
 * - `onMount`: Fetches method data on component mount.
 * 
 * Styles:
 * - `.drop-area`: Styles for the file drop area.
 * - `.progress-bar`: Styles for the progress bar container.
 * - `.progress`: Styles for the progress bar.
 * - `.upload-button`: Styles for the upload button.

-->
<script lang="ts">
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import { writable } from "svelte/store";
    import { createEventDispatcher } from "svelte";
    import { showSuccessToast, showErrorToast, showWarningToast, showInfoToast } from "../toasts";
    import { page } from "$app/stores";
    import { SVELTE_URL } from "$lib/environment";

    // Exported properties
    export let projectName: string;
    export let sessionName: string;

    // File to be uploaded
    let file: File | null = null;

    // Reactive stores
    let isLoading = writable(false); // Loading state for file upload
    let progress = writable(0); // Progress percentage for file upload
    let selectedFileName = writable<string | null>(null); // Store for selected file name
    let method = ""; // Selected method for the project

    // Event dispatcher
    const dispatch = createEventDispatcher();

    // Reactive file type rules based on the selected method
    $: allowedFileTypes =
        method === "leipzig" ? ["mp3", "wav"] : method === "berlin" ? ["wav"] : [];

    /**
     * Fetch method data on component mount.
     */
    onMount(async () => {
        const projectNameFromUrl = $page.params.project_name;
        projectName = projectNameFromUrl;

        try {
            await fm.init();
        } catch (error) {
            console.error("Error initializing file manager:", error);
        }

        if (projectName) {
            try {
                const response = await fetch(
                    `${SVELTE_URL}/api/v1/fileManager/getProjectSettings?name=${projectName}`
                );
                if (response.ok) {
                    const data = await response.json();
                    method = data.selectedMethod;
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
     * Handles file drop into the drop area.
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
     * Handles file selection via the file input.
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
     * @throws {Error} - If any validation fails or the upload encounters an issue.
     * Emits `progress` and `uploadComplete` events.
     */
    async function uploadFile(): Promise<void> {
        // Check if session name is set
        if (!sessionName) {
            showWarningToast("Bitte geben Sie einen Namen für den Aufnahmetag ein.");
            return;
        }

        // Check if a file is selected
        if (!file) {
            showWarningToast("Bitte eine Aufnahme auswählen.");
            return;
        }

        // Validate file size
        if (file.size > 2000000000) {
            showWarningToast("Aufnahme ist zu groß. Maximale Größe: 2 GB.");
            return;
        }

        // Validate file type
        const getFileExtension = (fileName: string) =>
            fileName.split(".").pop()?.toLowerCase() ?? "";
        if (!allowedFileTypes.includes(getFileExtension(file.name))) {
            showWarningToast(
                `Ungültiger Dateityp. Erlaubte Dateitypen: ${allowedFileTypes.join(", ")}`
            );
            return;
        }

        // Check if the session name already exists
        try {
            const allProjectFiles = await fm.listFiles(projectName);
            if (allProjectFiles[sessionName]) {
                showInfoToast(
                    "Aufnahmetag existiert bereits. Bitte geben Sie einen anderen Namen ein."
                );
                return;
            }
        } catch (error) {
            console.error("Error listing project files:", error);
            showErrorToast("Fehler beim Überprüfen des Aufnahmetagsnamens.");
            return;
        }

        // Perform the upload
        try {
            isLoading.set(true);
            progress.set(0);
            const xhr = new XMLHttpRequest();
            xhr.open("POST", `/api/v1/upload?projectDir=${projectName}&session=${sessionName}`);

            xhr.upload.onprogress = (event) => {
                if (event.lengthComputable) {
                    const percentComplete = (event.loaded / event.total) * 100;
                    progress.set(percentComplete);
                    dispatch("progress", { progress: percentComplete });
                }
            };

            xhr.onload = () => {
                if (xhr.status === 200) {
                    showSuccessToast("Aufnahme erfolgreich hochgeladen.");
                    dispatch("uploadComplete");
                } else {
                    console.error("Upload failed:", xhr.statusText);
                    showErrorToast("Fehler beim Hochladen der Aufnahme.");
                }
            };

            xhr.onerror = () => {
                console.error("Error during upload.");
                showErrorToast("Fehler beim Hochladen der Aufnahme.");
            };

            const formData = new FormData();
            formData.append("file", file);
            xhr.send(formData);
        } catch (error) {
            console.error("Error:", error);
            showErrorToast("Fehler beim Hochladen der Aufnahme.");
        } finally {
            isLoading.set(false);
            file = null;
            selectedFileName.set(null);
        }
    }
</script>

<!-- Template -->
<div>
    <!-- Drop Area -->
    <div
        class="drop-area"
        on:drop={handleDrop}
        on:dragover={handleDragOver}
        role="region"
        aria-label="Dateien hierher ziehen oder klicken, um eine Datei auszuwählen"
    >
        {#if $selectedFileName}
            <p>Ausgewählte Aufnahme: {$selectedFileName}</p>
        {:else}
            <p>Ziehen Sie die Aufnahme hierher oder wählen Sie eine Datei aus.</p>
        {/if}
    </div>

    <!-- File Input -->
    <input type="file" accept={"." + allowedFileTypes.join(",.")} on:change={handleFileChange} />

    <!-- Progress Bar -->
    {#if $isLoading}
        <div class="progress-bar">
            <div class="progress" style="width: {$progress}%"></div>
        </div>
    {/if}

    <!-- Upload Button -->
    <button on:click={uploadFile} class="upload-button">Hochladen</button>
</div>

<style>
    .drop-area {
        border: 2px dashed #ccc;
        padding: 20px;
        text-align: center;
        margin-bottom: 1rem;
    }

    .progress-bar {
        width: 100%;
        height: 10px;
        background-color: #e0e0e0;
        border-radius: 5px;
        margin: 1rem 0;
    }

    .progress {
        height: 100%;
        background-color: #4caf50;
        border-radius: 5px;
        transition: width 0.4s ease;
    }

    .upload-button {
        background-color: #f97316;
        color: white;
        padding: 0.5rem 1rem;
        border: none;
        border-radius: 5px;
        cursor: pointer;
    }

    .upload-button:hover {
        background-color: #c2410c;
    }
</style>
