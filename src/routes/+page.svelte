<script lang="ts">
    import Beispiel from "$lib/components/beispiel.svelte";
    import { count } from "$lib/index";
</script>

<h1 class="text-xl">Wilkommen!!</h1>
<p>
    Besuche <a href="https://kit.svelte.dev">kit.svelte.dev</a> und
    <a href="https://tailwindcss.com">tailwindcss.com</a>
</p>

<Beispiel />
<button
    class="mt-10 bg-red-600 px-6 py-2 rounded"
    on:click={() => count.set($count - 1)}
>
    Zahl verringern
</button>
