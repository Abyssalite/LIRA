<script lang="ts">
    import { count } from "$lib/index";
</script>

<h1 class="text-xl mt-10">
    {$count}
</h1>
<button
    class="mt-10 bg-slate-600 px-6 py-2 rounded"
    on:click={() => count.set($count + 1)}
>
    Zahl erhöhen
</button>
