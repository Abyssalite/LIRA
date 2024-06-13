<!-- PROJEKTANSICHT -->

<script lang="ts">
	//kit.svelte.dev/docs/load
	export let data: { summaries: 
		{project_name: string; 
		title: string;
		audio_src: string;
		description: string
		}[] };
</script>

<h1 class="text-xl">Willkommen!!</h1>
<p>
	Hier entsteht die Projektansicht.
</p>

<ul>
	{#each data.summaries as {project_name, title}}
		<li><a href="/{project_name}">{title}</a></li>
	{/each}
</ul>

