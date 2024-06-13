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
</script>

{#each days as date}
	<AudioButton audioName = {date} refLink = {testString}/>
{/each}

<AudioButton audioName = "neuer Aufnahmetag" refLink = "/test/create_day"/>