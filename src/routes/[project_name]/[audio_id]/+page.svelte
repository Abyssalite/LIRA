<!-- HAUPTSEITE -->
<script lang="ts">
	//kit.svelte.dev/docs/load
	export let data: {
		project: {
			project_name: string;
			title: string;
			description: string;
			audios: {
				audio_id: string;
				title: string;
				audio_src: string;
				description: string;
			}[];
		};
		audio: {
			audio_id: string;
			title: string;
			audio_src: string;
			description: string;
		};
	};
</script>

<h2>{data.audio.title}</h2>
<audio controls>
	<source src="{data.audio.audio_src}" type="audio/mpeg">
	Your browser does not support the audio element.
</audio>
<div>{@html data.audio.description}</div>
