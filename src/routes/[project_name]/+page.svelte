<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    import AudioButton from "$lib/components/audioButtons.svelte";
    /**button with an audio file name(/date) that opens its page of audio files*/

    export let data;
</script>

<p>Willkommen bei {data.project.title}</p>
<div>{data.project.description}</div>
<h2>Audios:</h2>

{#each data.project.audios as audio}
    <AudioButton
        audioName={audio.title}
        refLink={"/" + data.project.projectName + "/" + audio.audioId}
    />
{/each}

<AudioButton
    audioName="Neuer Aufnahmetag"
    refLink={"/" + data.project.projectName + "/create_day"}
/>
