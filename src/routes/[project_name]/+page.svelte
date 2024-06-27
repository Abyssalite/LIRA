<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    import AudioButton from "$lib/components/audioButtons.svelte";

    /**button with an audio file name(/date) that opens its page of audio files*/
    export let data;

    const filesObject = data.project.files;
    const arrayListNames = Object.keys(filesObject);

</script>

<p>Willkommen bei {data.project.name}</p>
<div>{data.project.metadata.beschreibung}</div>
<h2>Audios:</h2>

{#each arrayListNames as file}
    <AudioButton
        audioName={file}
        refLink={"/" + data.project.name + "/" + file}
    />
{/each}

<AudioButton
    audioName="Neuer Aufnahmetag"
    refLink={"/" + data.project.name + "/create_day"}
/>
