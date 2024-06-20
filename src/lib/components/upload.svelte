<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";

    let file: File;

    onMount(async () => {
        await fm.init();
        await fm.createProject("test");
        await fm.addFile(new File([], "test1.wav"), "test", "testSession");
        await fm.addFile(new File([], "test2.wav"), "test", "testSession2");
        await fm.addFile(new File([], "test3.wav"), "test", "testSession3");
        await fm.addFile(new File([], "test4.wav"), "test", "testSession4");
        await fm.addFile(new File([], "test5.pdf"), "test", "testSession5");

        console.log(await fm.getProject("test"));
        console.log(await fm.listFiles("test"));
        console.log(await fm.getFilesByEnding("test", ".wav"));
        console.log(await fm.getFilesByEnding("test", ".pdf"));

        await fm.addMetaData("test", "testkey", "testvalue");
        const { testkey } = await fm.getMetaData("test");
        console.log(testkey);
        await fm.deleteMetaData("test", "testkey");
        const { id } = await fm.getId("test");
        console.log(id);
    });

    async function handleDrop(event) {
        event.preventDefault();
        file = event.dataTransfer.files[0];
        if (file && (file.type === "audio/wav" || file.type === "application/pdf")) {
            await uploadFile();
        } else {
            alert("Bitte eine .wav oder .pdf Datei hochladen. Aktueller File Type: " + file.type );
        }
    }

    function handleDragOver(event) {
        event.preventDefault();
    }

    async function  handleFileChange(event) {
        file = event.target.files[0];
        if (file && (file.type === "audio/wav" || file.type === "application/pdf")) {
            await uploadFile();
        if (file && (file.type === "audio/wav" || file.type === "audio/x-wav" || file.type === "application/pdf")) {
            checkAndUploadFile(file);
        } else {
            alert("Bitte eine .wav oder .pdf Datei hochladen. Aktueller File Type: " + file.type );
        }
    }

    async function checkAndUploadFile(file) {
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

            if (response.status === 409) {
                const result = await response.json();
                if (confirm("Datei existiert bereits. Möchten Sie die Datei überschreiben?")) {
                    // send request to overwrite file
                    
                    uploadFile(file, true);
                }
            } else if (response.ok) {
                alert("Datei erfolgreich hochgeladen!");
            } else {
                alert("Fehler beim Hochladen der Datei!");
                console.error("Fehler:", response);
            }
        } catch (error) {
            console.error("Fehler:", error);
            alert("Fehler beim Hochladen der Datei.");
        }
    }

    async function uploadFile(file, overwrite = false) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("overwrite", overwrite ? "true" : "false");

        try {
            await fm.addFile(file, "test", "testSession");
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
