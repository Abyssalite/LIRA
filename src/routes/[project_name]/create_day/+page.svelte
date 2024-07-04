<script lang="ts">
    import FileList from "$lib/components/fileList.svelte";
    import Upload from "$lib/components/uploadWav.svelte";
    import { page } from "$app/stores";

    // Reactive assignment to get the project name from the URL parameters
    $: projectName = $page.params.project_name;

    // Session name for the recording day
    let sessionName = "";

    // Flag to trigger file list update
    let update = false;

    /**
     * Triggers an update to refresh the file list.
     */
    function triggerUpdate(): void {
        update = true;
    }
</script>

<div class="container">
    <div class="header">
        <h1 class="text-2xl font-bold mb-4">Audioupload für {projectName} / {sessionName}</h1>
    </div>

    {#if projectName}
        <div class="section">
            <div class="input-group">
                <label for="sessionName">Name des Aufnhametags:</label>
                <input
                    type="text"
                    id="sessionName"
                    bind:value={sessionName}
                    placeholder="Aufhnametag"
                />
            </div>
        </div>

        <div class="section">
            <h2 class="text-xl font-semibold">Hochgeladene Datei</h2>
            <FileList {projectName} {sessionName} {update} />
        </div>

        <div class="section">
            <h2 class="text-xl font-semibold">Upload der Aufnhame (max 2 GB)</h2>
            <Upload {projectName} {sessionName} on:uploadComplete={triggerUpdate} />
        </div>
    {:else}
        <p>Project name not found</p>
    {/if}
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
