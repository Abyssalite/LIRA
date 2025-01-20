<script lang="ts">
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { CircleX, Save, Scissors, Trash } from "lucide-svelte";
    import * as AlertDialog from "$lib/components/ui/shadcn-plugin/alert-dialog/index.js";
    import { createEventDispatcher } from "svelte";

    // Props
    export let message: string;
    export let isOpen: boolean;

    // Dispatch events
    const dispatch = createEventDispatcher();

    function handleDelete() {
        dispatch("delete");
    }

    function handleSave() {
        dispatch("save");
    }

    function handleCancel() {
        dispatch("cancel");
    }
    function handleCancelDelete() {
        dispatch("cancelDelete");
    }

    function handleCut() {
        dispatch("cancelDelete");
    }
</script>

<AlertDialog.Root bind:open={isOpen}>
    <div class="flex flex-wrap justify-center">
        <div class="flex space-x-4 my-2 grow">
            <AlertDialog.Trigger let:builder>
                <Button
                    builders={[builder]}
                    class="text-red-600 bg-red-100 hover:bg-red-300 flex-1"
                >
                    <Trash class="mr-2 h-4 w-4" />
                    Löschen
                </Button>
            </AlertDialog.Trigger>

            <AlertDialog.Action
                class="text-green-600 bg-green-100 hover:bg-green-300 flex-1"
                on:click={handleSave}
            >
                <Save class="mr-2 h-4 w-4" />
                Speichern
            </AlertDialog.Action>
        </div>

        <div class="flex space-x-4 grow">
            <AlertDialog.Action
                class="text-gray-800 bg-gray-300 hover:bg-gray-400 flex-1"
                on:click={handleCut}
            >
                <Scissors class="mr-2 h-4 w-4" />
                Schneiden
            </AlertDialog.Action>

            <AlertDialog.Action
                class="text-gray-600 bg-gray-100 hover:bg-gray-300 flex-1"
                on:click={handleCancel}
            >
                <CircleX class="mr-2 h-4 w-4" />
                Abbrechen
            </AlertDialog.Action>
        </div>
    </div>

    <AlertDialog.Content>
        <AlertDialog.Header>
            <AlertDialog.Title>
                {"Wollen Sie den Fehler '" + message + "' wirklich löschen?"}
            </AlertDialog.Title>
        </AlertDialog.Header>
        <AlertDialog.Footer class="flex justify-between space-x-4">
            <AlertDialog.Cancel
                class="text-gray-600 bg-gray-100 hover:bg-gray-300 flex-1"
                on:click={handleCancelDelete}
            >
                Abbrechen
            </AlertDialog.Cancel>
            <AlertDialog.Action
                class="text-red-600 bg-red-100 hover:bg-red-300 flex-1"
                on:click={handleDelete}
            >
                <Trash class="mr-2 h-4 w-4" />
                Löschen
            </AlertDialog.Action>
        </AlertDialog.Footer>
    </AlertDialog.Content>
</AlertDialog.Root>
