<script lang="ts">
    let liste: string[] = [
        "Tailwind CSS Intellisense",
        "Svelte for VS Code",
        "Svelte Intellisense",
        "Github Copilot"
    ];
</script>

<p>Wilkommen auf der Unterunterseite :D</p>

<p class="mt-10">
    Svelte kann coole Sachen wie diese Liste an tollen VSCode Extensions
    anzeigen:
</p>
<div class="space-y-2 mt-10">
    {#each liste as name}
        <p>{name}</p>
    {/each}
</div>
