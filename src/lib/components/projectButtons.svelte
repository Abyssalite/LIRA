<!--
 "This Svelte @component renders a customizable button with a title, link and background color. 
 The button's visibility and background color are controlled by internal state and props, 
 and it opens a specified URL in the same tab when clicked."
-->
<script lang="ts">
    import { onMount } from "svelte";
    /** allows for a function to run only once the DOM is ready */

    export let title: string;
    export let refLink: string;
    export let background: boolean;

    let buttonElement: HTMLButtonElement;
    let isColored = false; // state to control button visibility

    // decide whether button should have an orange background, then make it visible
    function coloring(): void {
        if (background) {
            buttonElement.className += " bg-orange-500 hover:bg-orange-700 text-white";
        } else {
            buttonElement.className += " bg-white hover:bg-gray-200 text-orange-500";
        }
        isColored = true;
    }

    // call the coloring function after the buttonElement is defined
    onMount(() => {
        coloring();
    });
</script>

<!-- 
@component
This component displays a button that opens a project's audio file page when clicked.
Also, it allows for the button to have an orange background.
Decides whether the button should have an orange background or not, then makes it visible.
Calls the coloring function after the buttonElement is defined.
-->

<!-- button that opens a project's audio file page -->
<button
    bind:this={buttonElement}
    class="font-bold py-2 px-4 rounded w-full mb-1.5 border-[3px] border-orange-500"
    style="display: {isColored ? `block` : `none`}"
    on:click={() => window.open(refLink, "_self")}
>
    {title}
</button>
