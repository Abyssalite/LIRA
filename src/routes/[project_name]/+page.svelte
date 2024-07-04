<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";
    import { page } from "$app/stores";

    /**
     * Button with an audio file name (/date) that opens its page of audio files
     */
    export let data: {
        project: {
            name: string;
            files: Record<string, string[]>;
            metadata: {
                beschreibung: string;
            };
        };
    };

    /**
     * Filters out specific keys from the files object.
     * @param files - The object containing files.
     * @param keysToRemove - The keys to be removed from the files object.
     * @returns The filtered files object.
     */
    const filterFiles = (
        files: Record<string, string[]>,
        keysToRemove: string[]
    ): Record<string, string[]> => {
        return Object.keys(files)
            .filter((key) => !keysToRemove.includes(key))
            .reduce(
                (obj, key) => {
                    obj[key] = files[key];
                    return obj;
                },
                {} as Record<string, string[]>
            );
    };

    // Filter out "manuscript" and "settings" from project files
    const filteredFiles = filterFiles(data.project.files, ["manuscript", "settings"]);
    // Create a list of file names
    const arrayListNames = Object.keys(filteredFiles);
</script>

<div class="container">
    <div class="header">
        <h1 class="text-2xl font-bold mb-4">Projekt: {$page.params.project_name}</h1>
    </div>

    <div class="section">
        <label for="projektBeschreibung">Projektbeschreibung:</label>
        <p>{data.project.metadata.beschreibung}</p>
        <h2 class="text-xl font-semibold">Aufnahmen</h2>
    </div>
</div>

{#each arrayListNames as file}
    <ProjectButton title={file} refLink={"/" + data.project.name + "/" + file} background={true} />
{/each}

<ProjectButton
    title="Neuer Aufnahmetag"
    refLink={"/" + $page.params.project_name + "/create_day"}
    background={false}
/>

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
</style>
