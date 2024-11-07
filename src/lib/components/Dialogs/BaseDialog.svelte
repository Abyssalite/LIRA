<!-- projectDialog.svelte -->
<script lang="ts">
    import * as fmb from "$lib/fileManagerBrowser";
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { Input } from "$lib/components/ui/shadcn-plugin/input/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import { Trash } from "lucide-svelte";
    import * as Dialog from "$lib/components/ui/shadcn-plugin/dialog/index.js";
    import * as AlertDialog from "$lib/components/ui/shadcn-plugin/alert-dialog/index.js";
    import { createEventDispatcher } from "svelte";

    export let title: string;
    export let dialogOpen: boolean;

    // löst das Ereignisse aus, auf welche die Unterkomponenten reagieren können
    const dispatch = createEventDispatcher();
    function handleSave() {
        dispatch("save"); 
    }

    function handleDelete() { 
        dispatch("delete");
    }


</script>

<Dialog.Root bind:open={dialogOpen}>
    <Dialog.Content class="sm:max-w-[425px]">
        <Dialog.Header>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Description></Dialog.Description>
        </Dialog.Header>
        <slot name="content"/>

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
                            ><slot name="deleteQuestion"/></AlertDialog.Title
                        >
                    </AlertDialog.Header>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Abbrechen</AlertDialog.Cancel>
                        <AlertDialog.Action
                            class="text-red-600 bg-red-100 hover:bg-red-300"
                            on:click={handleDelete}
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
                            on:click={handleSave}
                            class=" bg-gray-500 text-gray-100 hover:bg-gray-800"
                            >Speichern</AlertDialog.Action
                        >
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        </Dialog.Footer>
    </Dialog.Content>
</Dialog.Root>
