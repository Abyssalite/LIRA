<script lang="ts">
    import { createProject, addMetaData } from "$lib/fileManagerBrowser";
    import * as fm from "$lib/fileManagerBrowser";

    let projectName = "";
    let sprecher = "";
    let projektBeschreibung = "";
    let file: File | null = null;
    let isCreatingProject = false;

    let isButtonDisabled = true;

    async function handleCreateProject() {
        isCreatingProject = true; // Set to true to show feedback
        await createProject(projectName);

        // Call the addMeta function with the project name and meta data
        await addMetaData(projectName, "sprecher", sprecher);
        await addMetaData(projectName, "beschreibung", projektBeschreibung);

        if (file) {
            await uploadFile();
        }

        // Add any additional logic or navigation after project creation
        isCreatingProject = false; // Set to false to hide feedback
    }

    async function handleDrop(event: DragEvent) {
        event.preventDefault();
        const droppedFiles = event.dataTransfer?.files;
        if (droppedFiles) {
            file = droppedFiles[0];
            if (file && file.type === "application/pdf") {
                await uploadFile();
            } else {
                alert("Bitte eine .pdf Datei hochladen.");
            }
        }
    }

    function handleDragOver(event: DragEvent) {
        event.preventDefault();
    }

    async function handleFileChange(event: Event) {
        const target = event.target as HTMLInputElement;
        const selectedFiles = target.files;
        if (selectedFiles) {
            file = selectedFiles[0];
            if (file && file.type === "application/pdf") {
                await uploadFile();
            } else {
                alert("Bitte eine .pdf Datei hochladen.");
            }
        }
    }

    async function uploadFile() {
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);

        try {
            await fm.addFile(file, projectName, "testSession");
        } catch (error) {
            console.error("Fehler:", error);
            alert("Fehler beim Hochladen der Datei.");
        }
    }

    // Check if the project name is valid
    function isProjectNameValid() {
        const trimmedName = projectName.trim();
        console.log("Project name:", projectName, "Trimmed name:", trimmedName); // Debugging info
        const isValid = trimmedName !== "" && trimmedName.toLowerCase() !== "manuscript";
        console.log("Is project name valid?", isValid); // Debugging info
        if (isValid) {
            isButtonDisabled = false;
        }
        return isValid;
    }
</script>

<h2>
    Hier kann ein neues Projekt erstellt werden. Projekt Name ist wichtig für Ordnerstruktur, alles
    andere optional.
</h2>

<!-- Add an input field for the project name -->
<div class="eingabe">
    <div class="titles">
        Projekt Name:
        <input type="text" bind:value={projectName} placeholder="(pflicht)" class="input" />
    </div>
    <div class="titles">
        Sprecher:
        <input type="text" bind:value={sprecher} placeholder="(optional)" class="input" />
    </div>
    <div class="titles">
        Projektbeschreibung:
        <input
            type="text"
            bind:value={projektBeschreibung}
            placeholder="(optional)"
            class="input"
            style="height: 12rem;"
        />
    </div>
</div>

<!-- svelte-ignore a11y-no-static-element-interactions -->
<div class="drop-area" on:drop={handleDrop} on:dragover={handleDragOver}>
    Ziehen Sie Ihre .pdf Datei hierher.
</div>

<input type="file" accept=".pdf" on:change={handleFileChange} />

<!-- Add a button to trigger the project creation -->
<div>
    <button on:click={handleCreateProject} disabled={isButtonDisabled}>
        {isCreatingProject ? "Creating Project..." : "Create Project"}
    </button>
</div>

{#if !isProjectNameValid() && projectName.trim() !== ""}
    Der Projektname darf nicht "Manuscript" sein.
{/if}

<style>
    .eingabe {
        flex: auto;
        flex-direction: column;
    }

    .input {
        border-radius: 0.25rem /* 4px */;
        padding-left: 1rem /* 16px */;
        padding-right: 1rem /* 16px */;
    }

    .titles {
        flex: auto;
        flex-direction: row;
        background-color: #f97316;
        border-radius: 0.25rem /* 4px */;
        padding-top: 0.5rem /* 8px */;
        padding-bottom: 0.5rem /* 8px */;
        padding-left: 1rem /* 16px */;
        padding-right: 1rem /* 16px */;
        margin-bottom: 0.375rem /* 6px */;
    }

    .drop-area {
        border: 2px dashed #ccc;
        padding: 20px;
        text-align: center;
        cursor: pointer;
    }

    button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
</style>
