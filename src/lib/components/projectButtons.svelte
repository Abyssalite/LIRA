<!--
 * A Svelte @component that renders a button with customizable title, link, and background color.
 * 
 * Props:
 * - `title` (string): The text to display on the button.
 * - `refLink` (string): The URL to open when the button is clicked.
 * - `background` (boolean): Determines the background color of the button.
 * 
 * Internal State:
 * - `buttonElement` (HTMLButtonElement): Reference to the button element.
 * - `isColored` (boolean): State to control button visibility.
 * 
 * Functions:
 * - `coloring()`: Applies the appropriate background color to the button based on the `background` prop.
 * 
 * Lifecycle:
 * - `onMount()`: Calls the `coloring` function to set the button's background color once the DOM is ready.
 * 
 * Usage:
 * - The button is initially hidden and becomes visible once the background color is applied.
 * - Clicking the button opens the specified `refLink` in the same tab.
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

<!-- button that opens a project's audio file page -->
<button
    bind:this={buttonElement}
    class="font-bold py-2 px-4 rounded w-full mb-1.5 border-[3px] border-orange-500"
    style="display: {isColored ? `block` : `none`}"
    on:click={() => window.open(refLink, "_self")}
>
    {title}
</button>
