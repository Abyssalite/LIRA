<script lang="ts">
	import ProjectButton from "$lib/components/projectButtons.svelte";

	let projects: String[] = [ // Test-Projektnamen
		"Projekt 1",
		"Projekt 2",
		"Projekt 3"
	]
</script>

{#each projects as projectname}
	<ProjectButton projectName = {projectname}/>
{/each}