<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
    import AudioButton from "$lib/components/audioButtons.svelte";
    /**button with an audio file name(/date) that opens its page of audio files*/

    export let data;
</script>

<h2 class=" text-xl">Projekttitel:</h2>
{data.project.title}
<br />
<br />
<h2 class=" text-xl">Projektbeschreibung:</h2>
{@html data.project.description}
<br />
<h2 class=" text-xl">Audios:</h2>
<br />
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
