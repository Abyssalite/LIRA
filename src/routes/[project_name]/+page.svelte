<!-- AUFNAHMEÜBERSICHT -->

<script lang="ts">
	import AudioButton from "$lib/components/audioButtons.svelte";
	/**button with an audio file name(/date) that opens its page of audio files*/

	let days: String[] = [ // test audio names, will be replaced later
		"Tag 1",
		"Tag 2",
		"Tag 3"
	]

	let testString: string = "/test/test"
	
	export let data;
</script>

{#each data.project.audios as audio}
	<AudioButton audioName = {audio.title} refLink = {"/" + data.project.project_name + "/" + audio.audio_id}/>
{/each}

<AudioButton audioName = "neuer Aufnahmetag" refLink = "/test/create_day"/>

<p>Willkommen bei {data.project.title}</p>
<div>{@html data.project.description}</div>
<h2>Audios:</h2>
<ul>
	{#each data.project.audios as audio}
		<li><a href="/{data.project.project_name}/{audio.audio_id}">{audio.title}</a></li>
	{/each}
</ul>
