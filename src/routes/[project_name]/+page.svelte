<!-- AUFNAHMEÜBERSICHT -->
<script lang="ts">
	export let data;
</script>

<p>Willkommen bei {data.project.title}</p>
<div>{@html data.project.description}</div>

<h2>Audios:</h2>
<ul>
	{#each data.project.audios as audio}
		<li><a href="/{data.project.project_name}/{audio.audio_id}">{audio.title}</a></li>
	{/each}
</ul>
