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

        if (file && (file.type === "audio/wav" || file.type === "audio/x-wav")) {
            await uploadFile();
        } else {
            alert("Bitte eine .wav Datei hochladen.");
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
    async function handleFileChange(event: Event): Promise<void> {
        const input = event.target as HTMLInputElement;
        file = input.files?.[0];

        if (file && (file.type === "audio/wav" || file.type === "audio/x-wav")) {
            await uploadFile();
        } else {
            alert("Bitte eine .wav Datei hochladen.");
        }
    }

    /**
     * Uploads the selected file to the server.
     */
    async function uploadFile(): Promise<void> {
        isLoading.set(true);
        const formData = new FormData();
        formData.append("file", file);

        // Check if the file already exists
        let files = await fm.listFiles(projectName);
        let checkFile: string;
        if (files instanceof Error) {
            console.error(files);
        } else {
            for (let i = 0; i < files.length; i++) {
                // TODO audio id mit sessionName vergleichen?
                if (files[i].split("_")[0] === sessionName) {
                    checkFile = files[i];
                    break;
                }
            }
        }

        // Check if there is already a file in the session
        if (files.length > 0) {
            alert("Es existiert bereits eine Datei in der Session.");
            return;
        }

        // Upload the file
        try {
            console.log("Uploading file:", file);
            console.log("Project Name:", projectName);
            await fm.addFile(file, projectName, sessionName);
            alert("Datei erfolgreich hochgeladen.");
        } catch (error) {
            console.error("Fehler:", error);
            alert("Fehler beim Hochladen der Datei.");
        } finally {
            isLoading.set(false);
        }

        // Reload the page to update the file list
        //location.reload();
    }
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
    Ziehen Sie Ihre .wav Datei hierher oder
</div>

{#if $isLoading}
    <p>Lädt...</p>
{/if}

<input type="file" accept=".wav " on:change={handleFileChange} />

<style>
    .drop-area {
        border: 2px dashed #ccc;
        padding: 20px;
        text-align: center;
    }
</style>
