<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";
    /**button with an audio file name(/date) that opens its page of audio files*/
    export let data;

    const { manuscript, settings, ...otherFiles } = data.project.files;
    const arrayListNames = Object.keys(otherFiles);
</script>

<p>Willkommen bei {data.project.name}</p>
<div>{data.project.metadata.beschreibung}</div>
<h2>Audios:</h2>

{#each arrayListNames as file}
    <ProjectButton title={file} refLink={"/" + data.project.name + "/" + file} background={true} />
{/each}

<ProjectButton
    title="Neuer Aufnahmetag"
    refLink={"/" + data.project + "/create_day"}
    background={false}
/>
