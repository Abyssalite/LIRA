<!-- PROJEKTANSICHT -->

<script lang="ts">
	import ProjectButton from "$lib/components/projectButtons.svelte";
	/**button with a project name that opens its page of audio files*/

	let projects: String[] = [ // test project names, will be replaced later
		"Projekt 1",
		"Projekt 2",
		"Projekt 3"
	]

	let testString: string = "/welcome"	//kit.svelte.dev/docs/load

	export let data: { summaries: 
		{project_name: string; 
		title: string;
		audio_src: string;
		description: string
		}[] };
</script>

{#each data.summaries as {project_name, title}}
	<ProjectButton projectName = {title} refLink = {"/" + project_name}/>
{/each}

<ProjectButton projectName = "Neues Projekt" refLink = "/project_create"/>
<h1 class="text-xl">Willkommen!!</h1>
<p>
	Hier entsteht die Projektansicht.
</p>

<ul>
	{#each data.summaries as {project_name, title}}
		<li><a href="/{project_name}">{title}</a></li>
	{/each}
</ul>