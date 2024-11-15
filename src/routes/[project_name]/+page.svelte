<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";
    import SettingsButton from "$lib/components/settingsButton.svelte";
    import { page } from "$app/stores";
    import { filterFiles } from "$lib/filterFiles";

    /**
     * Button with an audio file name (/date) that opens its page of audio files
     */
    export let data: {
        project: {
            exists: boolean;
            name: string;
            files: Record<string, string[]>;
            metadata: {
                beschreibung: string;
            };
        };
    };

    // Filter out "manuscript" and "settings" from project files
    const filteredFiles = filterFiles(data.project.files, ["manuscript", "settings"]);
    // Create a list of file names
    const arrayListNames = Object.keys(filteredFiles);
</script>

{#if !data.project.exists}
    <div class="container">
        <div class="header">
            <h1 class="text-2xl font-bold mb-4">Projekt existiert nicht!</h1>
        </div>
        <div class="button-container">
            <!-- Link to the main page -->
            <a href="/" class="btn-back">Zurück zur Projektübersicht</a>
        </div>
    </div>
{:else}
    <div class="container">
        <div class="header">
            <h1 class="text-2xl font-bold mb-4">Projekt: {$page.params.project_name}</h1>
        </div>

        <div class="section">
            {#if data.project.metadata.beschreibung != ""}
                <label for="projektBeschreibung">Projektbeschreibung:</label>
                <p>{data.project.metadata.beschreibung}</p>
            {/if}
            <h2 class="text-xl font-semibold">Aufnahmen</h2>
        </div>
    </div>

    <SettingsButton title={$page.params.project_name} />

    {#each arrayListNames as file}
        <ProjectButton
            title={file}
            refLink={"/" + data.project.name + "/" + file}
            background={true}
        />
    {/each}

    <ProjectButton
        title="Neuer Aufnahmetag"
        refLink={"/" + $page.params.project_name + "/create_day"}
        background={false}
    />

    <!-- Back button -->
    <div class="button-container">
        <button class="btn-back" on:click={() => (window.location.href = "/")}>
            Zurück zur Projektübersicht</button
        >
    </div>
{/if}

<style>
    .container {
        padding: 1rem;
    }
    .header {
        margin-bottom: 1rem;
    }
    .section {
        margin-bottom: 2rem;
    }

    .button-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 1rem;
    }

    .btn-back {
        background-color: #c7c6c6;
        color: white;
        font-weight: bold;
        padding: 0.5rem;
        border-radius: 4px;
        text-decoration: none;
        text-align: center;
    }

    .btn-back:hover {
        background-color: #f97316;
    }
</style>
