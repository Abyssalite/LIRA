<!-- Call the addMeta function with the appropriate values -->
<script lang=ts>
    import Upload from "$lib/components/upload.svelte";
    import { createProject, addMetaData, fm } from "$lib/fileManagerBrowser";
    import {page} from "$app/stores";
    
    let projectName = "";
    let sprecher = "";
    let projektBeschreibung = "";
    let file: File; 

    async function handleCreateProject() {
        await createProject(projectName);
        
        // Call the addMeta function with the project name and meta data
        await addMetaData(projectName, sprecher, projektBeschreibung);
        
        // Add any additional logic or navigation after project creation
    }

    async function uploadFile() {
        const formData = new FormData();
        formData.append("file", file);

        try {
            await fm.addFile(file, projectName, "testSession");
        } catch (error) {
            console.error("Fehler:", error);
            alert("Fehler beim Hochladen der Datei.");
        }
    }
</script>


<h2>Hier sollen Projekte erstellt werden können.</h2>

<!-- Add an input field for the project name -->
<div><input type="text" bind:value={projectName} placeholder="Project Name" /></div>


<!-- Add input fields for Sprecher and Projektbeschreibung -->
<div><input type="text" bind:value={sprecher} placeholder="Sprecher" /></div>


<div><input type="text" bind:value={projektBeschreibung} placeholder="Projektbeschreibung" /></div>


<Upload projectName={$page.params.project_name}/>

<!-- Add a button to trigger the project creation -->
<div><button on:click={handleCreateProject}>Create Project</button></div>