<script lang="ts">
    import FileList from "$lib/components/fileList.svelte";
    import Upload from "$lib/components/upload.svelte";
    import { page } from "$app/stores";

    $: projectName = $page.params.project_name;
    let sessionName = "";
</script>

{JSON.stringify($page.params)}

<div class="container">
    <div class="header">
        <h1 class="text-2xl font-bold mb-4">Dateiverwaltung für {projectName} / {sessionName}</h1>
    </div>

    {#if projectName}
        <div class="section">
            <div class="input-group">
                <label for="sessionName">Benennung für Aufnahmetag:</label>
                <input
                    type="text"
                    id="sessionName"
                    bind:value={sessionName}
                    placeholder="Session Name"
                />
            </div>
        </div>

        <div class="section">
            <h2 class="text-xl font-semibold">Hochgeladene Datei</h2>
            <FileList {projectName} {sessionName} />
        </div>

        <div class="section">
            <h2 class="text-xl font-semibold">Neue Datei hochladen</h2>
            <Upload {projectName} {sessionName} />
        </div>
    {:else}
        <p>Projektname nicht gefunden</p>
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
