<script lang="ts">
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import { writable } from "svelte/store";
    import { createEventDispatcher } from "svelte";

    export let projectName: string;
    export let sessionName: string;

    // File to be uploaded
    let file: File;

    // Loading state for file upload
    let isLoading = writable(false);

    let selectedFileName = writable<string | null>(null);

    // Event dispatcher for custom events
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

        // Check if file is set
        if (!file) {
            alert("Please select a file.");
            return;
        }

        // Check file size
        if (file.size > 2000000000) {
            alert("File too large. Maximum allowed size is 2 GB.");
            return;
        }

        // Check if session name is set
        if (!sessionName || sessionName === "") {
            alert("Please enter a session name.");
            return;
        }

        // Check if session name already exists
        let allProjectFiles;
        try {
            allProjectFiles = await fm.listFiles(projectName);
        } catch (error) {
            console.error("Error listing project files:", error);
            alert("Error listing project files.");
            return;
        }

        if (allProjectFiles[sessionName]) {
            alert("Session name already exists. Only one upload per session is allowed.");
            return;
        }

        // Check if the file is a wav file
        if (file.type !== "audio/wav" && file.type !== "audio/x-wav") {
            alert("Please upload a .wav file.");
            return;
        }

        // Upload the file
        try {
            isLoading.set(true);
            await fm.addFile(projectName, sessionName, file);
            alert("File uploaded successfully.");
        } catch (error) {
            console.error("Error:", error);
            alert("Error uploading the file.");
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
