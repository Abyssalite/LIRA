<!--
    `This Svelte @component` provides a `dialog` allowing users to choose between exporting data as `.AAF` or `.txt`.

- **Props:**
    - `exportType` (`"AAF" | "Text" | null`): The selected `export type`, either `"AAF"` or `"Text"`. Initially `null`, indicating no selection.
    - `dialogOpen` (`boolean`): Indicates whether the `dialog` is currently open.

    **Functions:**
    - `selectType(type: "AAF" | "Text")`: Handles the selection of an `export type`.
        - `type`: The selected `export type` (`"AAF"` or `"Text"`).
        - Sets `exportType` to the selected value.
        - Closes the `dialog` by setting `dialogOpen` to `false`.

    **UI Components:**
    - `Dialog.Root`: The `root component` of the `dialog`, controlling its visibility.
    - `Dialog.Content`: The `content container` of the `dialog`, centered on the page.
    - `Dialog.Header`: The `header section` of the `dialog`, containing the `title` and `description`.
    - `Dialog.Title`: The `title` of the `dialog`, instructing the user on the available export formats.
    - `Dialog.Description`: A brief explanation prompting the user to choose an `export format`.
    - `Button`: A `button component` for selecting either the `.AAF` or `.txt` format.

    **Event Handling:**
    - `on:click={() => selectType("AAF")}`: Sets the `export type` to `"AAF"` and closes the `dialog`.
    - `on:click={() => selectType("Text")}`: Sets the `export type` to `"Text"` and closes the `dialog`.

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
</script>

<!-- Dialog component to let the user choose an export format -->
<Dialog.Root bind:open={dialogOpen}>
    <Dialog.Content class="flex flex-col justify-center items-center text-center">
        <Dialog.Header>
            <Dialog.Title>Advanced Authoring Format (.AAF) or Text (.txt)?</Dialog.Title>
            <Dialog.Description>Please select the desired export format.</Dialog.Description>
        </Dialog.Header>
        <div class="flex justify-center items-center space-x-4">
            <!-- Button to select .AAF format -->
            <Button class="w-32" on:click={() => selectType("AAF")}>.AAF</Button>
            <!-- Button to select .txt format -->
            <Button class="w-32" on:click={() => selectType("Text")}>.txt</Button>
        </div>
    </Dialog.Content>
</Dialog.Root>
