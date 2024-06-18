<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    let file: File;

    onMount(async () => {
        await fm.init();
        await fm.createProject("test");
    });

    function handleDrop(event) {
        event.preventDefault();
        file = event.dataTransfer.files[0];
        if (
            file &&
            (file.type === "audio/wav" || file.type === "application/pdf")
        ) {
            uploadFile();
        } else {
            alert("Bitte eine .wav oder .pdf Datei hochladen.");
        }
    }

    function handleDragOver(event) {
        event.preventDefault();
    }

    function handleFileChange(event) {
        file = event.target.files[0];
        if (
            file &&
            (file.type === "audio/wav" || file.type === "application/pdf")
        ) {
            uploadFile();
        } else {
            alert("Bitte eine .wav oder .pdf Datei hochladen.");
        }
    }

    async function uploadFile() {
        const formData = new FormData();
        formData.append("file", file);

        try {
            await fm.addFileToProject(file, "test", "testSession");
            await new Promise(f => setTimeout(f, 5000));
            await fm.deleteFileFromProject(file.name, "test", "testSession");
        } catch (error) {
            console.error("Fehler:", error);
            alert("Fehler beim Hochladen der Datei.");
        }
    }
</script>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
    Ziehen Sie Ihre .wav oder .pdf Datei hierher oder
</div>

<input type="file" accept=".wav, .pdf" on:change={handleFileChange} />

<style>
    .drop-area {
        border: 2px dashed #ccc;
        padding: 20px;
        text-align: center;
    }
</style>
