<script lang="ts">
    import { onMount } from 'svelte';

    export let projectName = "dummy";
    export let refLink: string;
    export let background: boolean;

    let buttonElement: HTMLButtonElement;
    let isColored = false; // State to control button visibility

    // Explicitly type the coloring function
    function coloring(): void {
        if (background) {
            buttonElement.className += " bg-orange-500 hover:bg-orange-700 text-white";
        } else {
            buttonElement.className += " bg-white hover:bg-gray-200 text-orange-500";
        }
        isColored = true; // Set state to true once coloring is done
    }

    // Use onMount to call the coloring function after the DOM is ready
    onMount(() => {
        coloring();
    });
</script>

<!-- button that opens a project's audio file page -->
<button
    bind:this={buttonElement}
    class="font-bold py-2 px-4 rounded w-full mb-1.5"
    style="display: {isColored ? 'block' : 'none'}"
    on:click={() => window.open(refLink, "_self")}
>
    {projectName}
</button>
