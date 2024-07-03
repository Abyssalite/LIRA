<script lang="ts">
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import { writable } from "svelte/store";
    export let projectName: string;
    export let sessionName: string;

    let file: File;
    let isLoading = writable(false);

    /**
     * Initializes file manager and creates a project on component mount.
     */
    onMount(async () => {
        await fm.init();
    });

    /**
     * Handles the drop event to upload a file.
     * @param event - The drop event.
     */
    async function handleDrop(event: DragEvent): Promise<void> {
        event.preventDefault();
        file = event.dataTransfer?.files[0];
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
    async function handleFileChange(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        file = input.files?.[0];
    }

    /**
     * Uploads the selected file to the server.
     */
    async function uploadFile(): Promise<void> {
        const formData = new FormData();
        formData.append("file", file);

        // check if file is set
        if (!file) {
            alert("Bitte eine Datei auswählen.");
            return;
        }

        // check file size
        if (file.size > 2000000000) {
            alert("Datei zu groß. Maximal 2 GB erlaubt.");
            return;
        }

        // check if session name is set
        if (!sessionName || sessionName === "") {
            alert("Bitte geben Sie einen Session Namen ein.");
            return;
        }

        // check if session name already exists
        let allProjectFiles = await fm.listFiles(projectName);
        if (allProjectFiles[sessionName]) {
            alert(
                "Session Name existiert bereits.\nHinweis: Es ist nur ein Upload pro Session erlaubt."
            );
            return;
        }

        // check if file is a wav file
        if (file.type !== "audio/wav" && file.type !== "audio/x-wav") {
            alert("Bitte eine .wav Datei hochladen.");
        }

        // Upload the file
        try {
            isLoading.set(true);
            await fm.addFile(projectName, sessionName, file);
            alert("Datei erfolgreich hochgeladen.");
        } catch (error) {
            console.error("Fehler:", error);
            alert("Fehler beim Hochladen der Datei.");
        } finally {
            isLoading.set(false);
        }
    }
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
    Ziehen Sie Ihre .wav Datei hierher oder
</div>

{#if $isLoading}
    <p class="loading">Lädt...</p>
{/if}

<input type="file" accept=".wav " on:change={handleFileChange} />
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
