<script lang="ts">
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import { writable } from "svelte/store";

    export let projectName: string;
    export let sprecher: string;
    export let projektBeschreibung: string;

    // File to be uploaded
    let file: File;

    // Loading state for file upload
    let isLoading = writable(false);

    let selectedFileName = writable<string | null>(null);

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
     */
    async function uploadFile(): Promise<void> {
        const formData = new FormData();
        formData.append("file", file);

        // Check if project name is set
        if (!projectName || projectName === "") {
            alert("Project name is missing.");
            return;
        }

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

        // Check if a manuscript file is already uploaded
        let allProjectFiles;
        try {
            allProjectFiles = await fm.listFiles(projectName);
        } catch (error) {
            console.error("Error listing files:", error);
            alert("Error listing project files.");
            return;
        }

        if (allProjectFiles.manuscript > 0 || allProjectFiles.manuscript !== undefined) {
            alert("A file has already been uploaded or the project already exists.");
            return;
        }

        // Check if the file is a PDF
        if (file.type !== "application/pdf") {
            alert("Please upload a .pdf file.");
            return;
        }

        // Upload file
        try {
            isLoading.set(true);
            await fm.createProject(projectName);
            await fm.addMetaData(projectName, "sprecher", sprecher);
            await fm.addMetaData(projectName, "beschreibung", projektBeschreibung);
            await fm.addFile(projectName, "manuscript", file);
            alert("Project successfully created.");
        } catch (error) {
            console.error("Error:", error);
            alert("Error uploading the file.");
        } finally {
            isLoading.set(false);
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
        <p>Ausgewähltes Manuskript : {$selectedFileName}</p>
    </div>
{:else}
    <div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
        <p>Ziehen Sie das Manuskript (.pdf) oder</p>
    </div>
{/if}

{#if $isLoading}
    <p class="loading">Lädt...</p>
{/if}

<input type="file" accept=".pdf " on:change={handleFileChange} />
<button on:click={uploadFile} class="upload-button">Projekt erstellen</button>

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
