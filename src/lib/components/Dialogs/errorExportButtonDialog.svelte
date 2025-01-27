<!-- 
 "This Svelte @component provides a dialog that allows users to choose 
 between exporting data as .AAF or .txt. 
 The component has two buttons for selecting the export type, and when a button is clicked, 
 the selected export type is set and the dialog is closed."
-->
<script lang="ts">
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import * as Dialog from "$lib/components/ui/shadcn-plugin/dialog/index.js";

    /**
     * The selected export type, either "AAF" or "Text".
     * Initially set to null to indicate no selection.
     */
    export let exportType: "AAF" | "Text" | null;

    /**
     * Indicates whether the dialog is currently open.
     */
    export let dialogOpen: boolean;

    /**
     * Function to handle the selection of an export type.
     *
     * @param { "AAF" | "Text" } type - The selected export type ("AAF" or "Text").
     */
    function selectType(type: "AAF" | "Text") {
        exportType = type; // Sets the user’s selection.
        dialogOpen = false; // Closes the dialog.
    }

    /**
     * Closes the dialog without setting an export type.
     * This is triggered when the user manually closes the dialog.
     */
    function closeDialog() {
        dialogOpen = false; // Ensures the dialog is closed.
        exportType = null; // Resets the export type selection.
    }
</script>

<!-- Dialog component to let the user choose an export format -->
<Dialog.Root bind:open={dialogOpen} on:close={closeDialog}>
    <Dialog.Content class="flex flex-col justify-center items-center text-center">
        <Dialog.Header>
            <Dialog.Title>Advanced Authoring Format (.AAF) und Text (.txt)</Dialog.Title>
            <Dialog.Description
                >In welchem Format sollen die Marker exportiert werden?</Dialog.Description
            >
        </Dialog.Header>
        <div class="flex justify-center items-center space-x-4">
            <!-- Button to select .AAF format -->
            <Button class="w-32" on:click={() => selectType("AAF")}>.AAF</Button>
            <!-- Button to select .txt format -->
            <Button class="w-32" on:click={() => selectType("Text")}>.txt</Button>
        </div>
    </Dialog.Content>
</Dialog.Root>
