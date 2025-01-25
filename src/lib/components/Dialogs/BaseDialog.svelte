<!--
"This Svelte @component provides a modal dialog with configurable content, 
featuring save and delete confirmation dialogs. 
The component allows users to customize the content, similarity threshold input field, 
WAV file download option, and delete confirmation message. 
It also provides buttons for save and delete actions, which can be triggered by clicking on them."
-->

<script lang="ts">
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { Trash } from "lucide-svelte";
    import * as Dialog from "$lib/components/ui/shadcn-plugin/dialog/index.js";
    import * as AlertDialog from "$lib/components/ui/shadcn-plugin/alert-dialog/index.js";
    import { createEventDispatcher } from "svelte";

    // Dialog title and open state
    export let title: string;
    export let dialogOpen: boolean;

    // Dispatches events for save and delete actions
    const dispatch = createEventDispatcher();

    // Event handler for save action
    function handleSave() {
        dispatch("save");
    }

    // Event handler for delete action
    function handleDelete() {
        dispatch("delete");
    }
</script>

<Dialog.Root bind:open={dialogOpen}>
    <Dialog.Content class="sm:max-w-[425px]">
        <Dialog.Header>
            <Dialog.Title style="max-width: 380px; overflow:hidden">{title}</Dialog.Title>
            <Dialog.Description></Dialog.Description>
        </Dialog.Header>

        <!-- Slot for additional content in the dialog -->
        <slot name="content" />
        <slot name="similarityThreshold" />
        <slot name="silenceThreshold" />
        <slot name="silenceLengthThreshold" />
        <slot name="wavDownload" />

        <Dialog.Footer class="flex justify-between space-x-4">
            <!-- Alert dialog for delete confirmation -->
            <AlertDialog.Root>
                <AlertDialog.Trigger asChild let:builder>
                    <Button
                        builders={[builder]}
                        class="flex-1 text-red-600 bg-red-100 hover:bg-red-300"
                    >
                        <Trash class="mr-2 h-4 w-4" />
                        Löschen
                    </Button>
                </AlertDialog.Trigger>
                <AlertDialog.Content>
                    <AlertDialog.Header>
                        <AlertDialog.Title style="max-width: 380px; overflow:hidden">
                            <slot name="deleteQuestion" />
                        </AlertDialog.Title>
                    </AlertDialog.Header>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Abbrechen</AlertDialog.Cancel>
                        <AlertDialog.Action
                            class="text-red-600 bg-red-100 hover:bg-red-300"
                            on:click={handleDelete}
                        >
                            <Trash class="mr-2 h-4 w-4" />
                            Löschen
                        </AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>

            <!-- Alert dialog for save confirmation -->
            <AlertDialog.Root>
                <AlertDialog.Trigger asChild let:builder>
                    <Button
                        builders={[builder]}
                        class="flex-1 bg-gray-500 text-gray-100 hover:bg-gray-800"
                    >
                        Speichern
                    </Button>
                </AlertDialog.Trigger>
                <AlertDialog.Content>
                    <AlertDialog.Header>
                        <AlertDialog.Title>Wollen Sie die Änderungen übernehmen?</AlertDialog.Title>
                    </AlertDialog.Header>
                    <AlertDialog.Footer>
                        <AlertDialog.Cancel>Abbrechen</AlertDialog.Cancel>
                        <AlertDialog.Action
                            on:click={handleSave}
                            class="bg-gray-500 text-gray-100 hover:bg-gray-800"
                        >
                            Speichern
                        </AlertDialog.Action>
                    </AlertDialog.Footer>
                </AlertDialog.Content>
            </AlertDialog.Root>
        </Dialog.Footer>
    </Dialog.Content>
</Dialog.Root>
