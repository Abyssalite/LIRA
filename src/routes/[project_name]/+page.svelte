<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    //import SettingsButton from "$lib/components/settingsButton.svelte";
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { page } from "$app/stores";
    import { filterFiles } from "$lib/filterFiles";
    import SessionCard from "$lib/components/Cards/sessionCard.svelte";
    import SessionCardNew from "$lib/components/Cards/sessionCardNew.svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";

    // Get the project name from the URL
    let { project_name } = $page.params;
    let projectName = project_name;

    type Files = Record<string, string[]>;

    // list all files in the project
    let sessions: Files = {};

    // filtered list without "manuscript" and "settings"
    let filteredSessions: Files = {};

    onMount(async () => {
        try {
            const result = await fm.listFiles(projectName);
            sessions = result;
            // filteredFiles
            filteredSessions = filterFiles(sessions, ["manuscript", "settings"]);
        } catch (error) {
            console.error("Error fetching files:", error);
        }
    });
</script>

{#if sessions.message}
    <div class="text-center">
        <h1 class="text-4xl mb-4">Projekt existiert nicht</h1>
        <Button
            class="bg-gray-500 text-gray-100 hover:bg-gray-800"
            on:click={() => (window.location.href = "/")}
        >
            Zurück zur Hauptseite
        </Button>
    </div>
{:else}
    <h1 class="text-center text-4xl">{projectName}</h1>

    <!--<SettingsButton title={$page.params.project_name} />-->

    <div>
        <Button
            class="mb-5 bg-gray-500 text-gray-100 hover:bg-gray-800"
            on:click={() => (window.location.href = "/")}
        >
            Zurück zur Projektübersicht
        </Button>

        <div class="flex flex-wrap gap-4">
            <SessionCardNew link="{projectName}/create_day" />
            {#each Object.keys(filteredSessions) as sessionName}
                <SessionCard {sessionName} {projectName} link="/{projectName}/{sessionName}" />
            {/each}
        </div>
    </div>
{/if}
