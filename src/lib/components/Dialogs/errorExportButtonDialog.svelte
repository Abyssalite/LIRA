<script lang="ts">
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import * as Dialog from "$lib/components/ui/shadcn-plugin/dialog/index.js";

    export let exportType: "AAF" | "Text" | null;
    export let dialogOpen: boolean;

    function selectType(type: "AAF" | "Text") {
        exportType = type; // Setzt die Auswahl des Benutzers
        dialogOpen = false; // Schließt den Dialog
    }
</script>

<Dialog.Root bind:open={dialogOpen}>
    <Dialog.Content class="flex flex-col justify-center items-center text-center">
        <Dialog.Header>
            <Dialog.Title>Advanced Authoring Format (.AAF) oder Text (.txt)?</Dialog.Title>
            <Dialog.Description>
                Bitte wählen Sie das gewünschte Exportformat aus.
            </Dialog.Description>
        </Dialog.Header>
        <div class="flex justify-center items-center space-x-4">
            <Button class="w-32" on:click={() => selectType("AAF")}>.AAF</Button>
            <Button class="w-32" on:click={() => selectType("Text")}>.txt</Button>
        </div>
    </Dialog.Content>
</Dialog.Root>
