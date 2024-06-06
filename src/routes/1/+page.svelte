<script lang="ts">
    let seitenname: string = "Unterseite 🥳";
</script>

<p>Wilkommen auf der {seitenname}</p>

{#if seitenname == "Unterseite 🥳"}
    <button
        class="mt-10 bg-purple-500 rounded-lg px-6 py-2"
        on:click={() => (seitenname = "dunklen Seite der Macht! ☹️")}
    >
        ❌❌❌ Klick mich nicht ❌❌❌
    </button>
{:else}
    <p class="mt-10">böse!</p>
{/if}
