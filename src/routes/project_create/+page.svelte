<script lang="ts">
    import Upload from "$lib/components/uploadPdf.svelte";

    let projectName = "";
    let sprecher = "";
    let projektBeschreibung = "";
</script>

<div class="container">
    <div class="header">
        <h1 class="text-2xl font-bold mb-4">Projekt erstellen</h1>
    </div>

    <div class="section">
        <!-- Input field for the project name -->
        <div class="input-group">
            <label for="projectName">Projektname:</label>
            <input
                type="text"
                id="projectName"
                bind:value={projectName}
                placeholder="Projectname"
            />
        </div>

        <!-- Input fields for Sprecher and Projektbeschreibung -->
        <div class="input-group">
            <label for="sprecher">Sprecher/innnen:</label>
            <input type="text" id="sprecher" bind:value={sprecher} placeholder="Sprecher/innen" />
        </div>

        <!-- Input field for the project description -->
        <div class="input-group">
            <label for="projektBeschreibung">Projektbeschreibung:</label>
            <input
                type="text"
                id="projektBeschreibung"
                bind:value={projektBeschreibung}
                placeholder="Projektbeschreibung"
            />
        </div>
    </div>

    <div class="section">
        <h2 class="text-xl font-semibold">Upload Manuskript (max 2 GB)</h2>
        <Upload {projectName} {sprecher} {projektBeschreibung} />
    </div>
</div>

<style>
    .container {
        max-width: 800px;
        margin: 0 auto;
        padding: 1rem;
    }
    .header {
        text-align: center;
        margin-bottom: 2rem;
    }
    .section {
        margin-bottom: 2rem;
        padding: 1rem;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        background-color: #f9fafb;
    }
    .section h2 {
        margin-top: 0;
    }
    .input-group {
        margin-bottom: 1rem;
    }
    .input-group label {
        display: block;
        font-weight: bold;
        margin-bottom: 0.5rem;
    }
    .input-group input {
        width: 100%;
        padding: 0.5rem;
        border: 1px solid #e5e7eb;
        border-radius: 0.25rem;
    }
</style>
