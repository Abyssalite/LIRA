<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    let file;

    

    

    onMount(async () => {
        await fm.init();
        await fm.createProject("test");

    });



    

    function handleDrop(event) {
        event.preventDefault();
        file = event.dataTransfer.files[0];
        if (file && file.type === "audio/wav") {
            uploadFile();
        } else {
            alert("Bitte eine .wav Datei hochladen.");
        }
    }

    function handleDragOver(event) {
        event.preventDefault();
    }

    function handleFileChange(event) {
        file = event.target.files[0];
        if (file && file.type === "audio/wav") {
            uploadFile();
        } else {
            alert("Bitte eine .wav Datei hochladen.");
        }
    }

    async function uploadFile() {
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch(
                //TODO get projectDir from somewhere
                "http://localhost:5173/api/v1/upload?projectDir=test",
                {
                    method: "POST",
                    body: formData
                }
            );

            if (response.ok) {
                alert("Datei erfolgreich hochgeladen!");
            } else {
                alert("Fehler beim Hochladen der Datei.");
                console.error("Fehler:", response);
            }
        } catch (error) {
            console.error("Fehler:", error);
            alert("Fehler beim Hochladen der Datei.");
        }
    }
</script>

<div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
    Ziehen Sie Ihre .wav Datei hierher oder
</div>

<input type="file" accept=".wav" on:change={handleFileChange} />

<style>
    .drop-area {
        border: 2px dashed #ccc;
        padding: 20px;
        text-align: center;
    }
</style>
