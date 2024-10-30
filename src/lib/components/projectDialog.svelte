<!-- projectDialog.svelte -->
<script lang="ts">
    import { Button, buttonVariants } from "$lib/components/ui/button/index.js";
    import * as Dialog from "$lib/components/ui/dialog/index.js";
    import { Input } from "$lib/components/ui/input/index.js";
    import { Label } from "$lib/components/ui/label/index.js";
    import * as fmb from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import { dragDisable } from "d3";
    import { Trash } from "lucide-svelte";
    import { Textarea } from "$lib/components/ui/textarea/index.js";

    export let title: string;
    export let showModal = false;
    export let closeModal;

    let metadata: any = null;
    let description = "";
    let speaker = "";

    onMount(async () => {
        try {
            const result = await fmb.getMetaData(title);
            console.log("Metadata:", result);
            metadata = result;
            description = metadata.beschreibung;
            speaker = metadata.sprecher;
        } catch (error) {
            console.error("Error fetching metadata:", error);
        }
    });

    // Funktion, um die Änderungen zu speichern
    async function save() {
        // delete old metadata
        fmb.deleteMetaData(title, "beschreibung");
        fmb.deleteMetaData(title, "sprecher");
        // save new metadata
        //fm.addMetaData(title, "beschreibung", descriptionNew);
        //fm.addMetaData(title, "sprecher", speakerNew);
        // update project title
        // fm.renameProject(title, titleNew);
    }
</script>

{#if showModal}
    <Dialog.Root open={showModal} on:close={closeModal}>
        <Dialog.Content class="sm:max-w-[425px]">
            <Dialog.Header>
                <Dialog.Title>{title}</Dialog.Title>
                <Dialog.Description></Dialog.Description>
            </Dialog.Header>
            <div class="grid gap-4 py-4">
                <div class="grid grid-cols-4 items-center gap-4">
                    <Label class="text-right">Name</Label>
                    <Input value={title} class="col-span-3" />
                </div>
                <div class="grid grid-cols-4 items-center gap-4">
                    <Label class="text-right">Beschreibung</Label>
                    <Textarea value={description} class="col-span-3 h-32" />
                </div>
                <div class="grid grid-cols-4 items-center gap-4">
                    <Label class="text-right">Sprecher</Label>
                    <Input value={speaker} class="col-span-3" />
                </div>
            </div>
            <Dialog.Footer>
                <Button variant="destructive">
                    <Trash class="mr-2 h-4 w-4" />
                    Löschen
                </Button>
                <Button on:click={closeModal}>Abbrechen</Button>
                <Button type="submit" on:click={closeModal}>Speichern</Button>
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
{/if}
