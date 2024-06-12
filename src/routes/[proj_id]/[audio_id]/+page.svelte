<script lang="ts">
	import UploadAudio from '$lib/components/UploadAudio.svelte';
	import StreamAudio from '$lib/components/StreamAudio.svelte';
	import { page } from '$app/stores';
  
	$: audioUrl = $page.data.audioUrl;
  </script>
  
  <!-- <UploadAudio {audioUrl} /> -->
  <StreamAudio />
  