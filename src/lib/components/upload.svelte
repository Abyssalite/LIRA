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
            alert("Bitte eine .wav oder .pdf Datei hochladen.");
        }
    }

    function handleDragOver(event) {
        event.preventDefault();
    }

    async function  handleFileChange(event) {
        file = event.target.files[0];
        if (file && (file.type === "audio/wav" || file.type === "application/pdf")) {
            await uploadFile();
        } else {
            alert("Bitte eine .wav oder .pdf Datei hochladen.");
        }
    }

    async function uploadFile() {
        const formData = new FormData();
        formData.append("file", file);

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
