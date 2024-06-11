<script lang="ts">
	import UploadAudio from '$lib/components/UploadAudio.svelte';
	import StreamAudio from '$lib/components/StreamAudio.svelte';
	let liste: string[] = [
		'Tailwind CSS Intellisense',
		'Svelte for VS Code',
		'Svelte Intellisense',
		'Github Copilot'
	];
</script>

<StreamAudio />
