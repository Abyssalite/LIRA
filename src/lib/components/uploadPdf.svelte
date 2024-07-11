<script lang="ts">
    import { SVELTE_URL } from "$lib/environment";
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import { writable } from "svelte/store";
    import { createEventDispatcher } from "svelte";

    export let projectName: string;
    export let sprecher: string;
    export let projektBeschreibung: string;

    // File to be uploaded
    let file: File;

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
     */
    async function uploadFile(): Promise<void> {
        const formData = new FormData();
        formData.append("file", file);

        // Check if project name is set
        if (!projectName || projectName === "") {
            alert("Bitte geben Sie einen Projektnamen ein.");
            return;
        }

        // Check if file is set
        if (!file) {
            alert("Bitte ein Manuskript auswählen.");
            return;
        }

        // Check file size
        if (file.size > 2000000000) {
            alert("Das Manuskript darf maximal 2 GB groß sein.");
            return;
        }

        // Check if a manuscript file is already uploaded
        let allProjectFiles;
        try {
            allProjectFiles = await fm.listFiles(projectName);
        } catch (error) {
            console.error("Error listing files:", error);
            alert("Fehler beim Auflisten der Dateien.");
            return;
        }

        if (allProjectFiles.manuscript > 0 || allProjectFiles.manuscript !== undefined) {
            alert("Ein Manuskript wurde bereits hochgeladen oder das Projekt existiert bereits.");
            return;
        }

        // Check if the file is a PDF
        if (file.type !== "application/pdf") {
            alert("Bitte wählen Sie eine PDF-Datei aus.");
            return;
        }

        // Upload file
        try {
            isLoading.set(true);
            console.log("!1");
            await fm.createProject(projectName);
            console.log("!2");

            await fm.addMetaData(projectName, "sprecher", sprecher);
            console.log("!3");

            await fm.addMetaData(projectName, "beschreibung", projektBeschreibung);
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

            alert("Manuskript erfolgreich hochgeladen.");
        } catch (error) {
            console.error("Error:", error);
            alert("Fehler beim Hochladen des Manuskripts.");
        } finally {
            isLoading.set(false);
            dispatch("projectUploadComplete");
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
