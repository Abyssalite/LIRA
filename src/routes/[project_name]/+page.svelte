<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    import AudioButton from "$lib/components/audioButtons.svelte";
    /**button with an audio file name(/date) that opens its page of audio files*/

    export let data;
</script>

<h2>Projekttitel</h2>
<p>Projekttitel: {data.project.title}</p>
<div>Projektbeschreibung: {data.project.description}</div>
<h2>Audios:</h2>

{#each data.project.audios as audio}
    <AudioButton
        audioName={audio.title}
        refLink={"/" + data.project.project_name + "/" + audio.audio_id}
    />
{/each}

<AudioButton
    audioName="Neuer Aufnahmetag"
    refLink={"/" + data.project.project_name + "/create_day"}
/>
