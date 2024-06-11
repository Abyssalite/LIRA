<!-- PROJEKTANSICHT -->

<script lang="ts">
	import ProjectButton from "$lib/components/projectButtons.svelte";
	/**button with a project name that opens its page of audio files*/

	let projects: String[] = [ // test project names, will be replaced later
		"Projekt 1",
		"Projekt 2",
		"Projekt 3"
	]

	let testString: string = "/test"
</script>

{#each projects as name}
	<ProjectButton projectName = {name} refLink = {testString}/>
{/each}

<ProjectButton projectName = "Neues Projekt" refLink = "/project_create"/>