<!-- projectDialog.svelte -->
<script lang="ts">
    import * as fmb from "$lib/fileManagerBrowser";
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { Input } from "$lib/components/ui/shadcn-plugin/input/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import { Trash } from "lucide-svelte";
    import * as Dialog from "$lib/components/ui/shadcn-plugin/dialog/index.js";
    import * as AlertDialog from "$lib/components/ui/shadcn-plugin/alert-dialog/index.js";

    export let title: string;
    export let dialogOpen: boolean;

    let metadata = null;
    let speaker = "";

    // Function to load metadata when the dialog opens
    async function loadMetadata() {
        try {
            const result = await fmb.getMetaData(title);
            metadata = result;
            speaker = metadata.sprecher || "";
        } catch (error) {
            console.error("Error fetching metadata:", error);
        }
    }

    // Watch for `dialogOpen` changes to load/reset data
    $: if (dialogOpen) {
        void loadMetadata();
    } else {
        // Reset fields when the dialog closes
        metadata = null;
        speaker = "";
    }

    async function deleteProject() {
        try {
            await fmb.deleteProject(title);
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error deleting project:", error);
        }
    }

    // TODO: Save changes - es fehlen noch die Funktionen dafür in fileManagerBrowser
    // (auch renameProject!!! - fileManger Funktion funktioniert hier nicht)
    async function saveChanges() {
        try {
            await fmb.deleteMetaData(title, "sprecher");
            await fmb.addMetaData(title, "sprecher", speaker);
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error saving changes:", error);
        }
    }
</script>

<Dialog.Root bind:open={dialogOpen}>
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
                <Label class="text-right">Verlag</Label>
                <Input class="col-span-3" />
            </div>
            <div class="grid grid-cols-4 items-center gap-4">
                <Label class="text-right">Sprecher</Label>
                <Input bind:value={speaker} class="col-span-3" />
            </div>
        </div>

        <Dialog.Footer class="flex justify-between space-x-4">
            <!-- das spacing der buttons funktioniert noch nicht ganz-->
            <AlertDialog.Root>
                <AlertDialog.Trigger asChild let:builder>
                    <!-- Button ohne variant oder type, da "AlertDialog.Action"-->
                    <Button
                        builders={[builder]}
                        class="flex-1 text-red-600 bg-red-100 hover:bg-red-300"
                        ><Trash class="mr-2 h-4 w-4" />
                        Löschen</Button
                    >
                </AlertDialog.Trigger>
                <AlertDialog.Content>
                    <AlertDialog.Header>
                        <AlertDialog.Title
                            >Wollen Sie das Projekt {title} wirklich löschen?</AlertDialog.Title
                        >
                    </AlertDialog.Header>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Abbrechen</AlertDialog.Cancel>
                        <AlertDialog.Action
                            class="text-red-600 bg-red-100 hover:bg-red-300"
                            on:click={deleteProject}
                            ><Trash class="mr-2 h-4 w-4" />
                            Löschen</AlertDialog.Action
                        >
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>

            <AlertDialog.Root>
                <AlertDialog.Trigger asChild let:builder>
                    <Button
                        builders={[builder]}
                        class="flex-1 bg-gray-500 text-gray-100 hover:bg-gray-800">Speichern</Button
                    >
                </AlertDialog.Trigger>
                <AlertDialog.Content>
                    <AlertDialog.Header>
                        <AlertDialog.Title>Wollen Sie die Änderungen übernehmen?</AlertDialog.Title>
                    </AlertDialog.Header>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Abbrechen</AlertDialog.Cancel>
                        <AlertDialog.Action
                            on:click={saveChanges}
                            class=" bg-gray-500 text-gray-100 hover:bg-gray-800"
                            >Speichern</AlertDialog.Action
                        >
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        </Dialog.Footer>
    </Dialog.Content>
</Dialog.Root>
