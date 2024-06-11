<script lang="ts">
	import TextView from '$lib/components/TextView.svelte';
	import Beispiel from '$lib/components/beispiel.svelte';
	import { count } from '$lib/index';
</script>

<h1 class="text-xl">Wilkommen!!</h1>

<Beispiel />
<button class="mt-10 bg-red-600 px-6 py-2 rounded" on:click={() => count.set($count - 1)}>
	Zahl verringern
</button>


<TextView />

<TextView />