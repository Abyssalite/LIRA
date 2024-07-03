<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";
    /**button with an audio file name(/date) that opens its page of audio files*/
    export let data;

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
    const filteredFiles = filterFiles(data.project.files, ["manuscript", "settings"]);
    const arrayListNames = Object.keys(filteredFiles);

    import { page } from "$app/stores";

</script>

{JSON.stringify($page.params)}

<p>Willkommen bei {$page.params.project_name}</p>
<div>{data.project.metadata.beschreibung}</div>
<h2>Audios:</h2>

{#each arrayListNames as file}
    <ProjectButton title={file} refLink={"/" + data.project.name + "/" + file} background={true} />
{/each}

<ProjectButton
    title="Neuer Aufnahmetag"
    refLink={"/" + $page.params.project_name + "/create_day"}
    background={false}
/>
