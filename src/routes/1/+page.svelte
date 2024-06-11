<script lang="ts">
	import AudioButton from "$lib/components/audioButtons.svelte";

	let days: String[] = [ // Test-Projektnamen
		"Tag 1",
		"Tag 2",
		"Tag 3"
	]
</script>

{#each days as date}
	<AudioButton audioName = {date}/>
{/each}