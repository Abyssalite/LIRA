<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";
    /**button with an audio file name(/date) that opens its page of audio files*/
    export let data;

    const filesObject = data.project.files;
    const arrayListNames = Object.keys(filesObject);
</script>

<p>Willkommen bei {data.project.name}</p>
<div>{data.project.metadata.beschreibung}</div>
<h2>Audios:</h2>

{#each data.project.audios as audio}
    <ProjectButton
        title={audio.title}
        refLink={"/" + data.project.projectName + "/" + audio.audioId}
        background={true}
    />
{/each}

<ProjectButton
    title="Neuer Aufnahmetag"
    refLink={"/" + data.project.projectName + "/create_day"}
    background={false}
/>
