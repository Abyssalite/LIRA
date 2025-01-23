<!--
    `This Svelte @component` provides an `alert dialog` for confirming the deletion of an `error`, 
    along with additional options to `save`, `cut`, or `cancel` the action.

- **Props:**
    - `message` (`string`): The `error message` displayed in the `dialog`.
    - `isOpen` (`boolean`): Indicates whether the `dialog` is currently open.

    **Event Dispatchers:**
    - `delete`: Dispatched when the `delete` action is confirmed.
    - `save`: Dispatched when the `save` action is selected.
    - `cancel`: Dispatched when the `cancel` button is clicked.
    - `cancelDelete`: Dispatched when the `cancel delete` button is clicked.
    - `cut`: Dispatched when the `cut` action is selected.

    **Functions:**
    - `handleDelete()`: Dispatches the `delete` event.
    - `handleSave()`: Dispatches the `save` event.
    - `handleCancel()`: Dispatches the `cancel` event.
    - `handleCancelDelete()`: Dispatches the `cancelDelete` event.
    - `handleCut()`: Dispatches the `cut` event.

    **UI Components:**
    - `AlertDialog.Root`: The `root component` for the `alert dialog`, controlling its visibility.
    - `AlertDialog.Trigger`: The `button trigger` that opens the `alert dialog`.
    - `AlertDialog.Content`: The `main content` of the `dialog`, displaying the `confirmation message`.
    - `AlertDialog.Header`: The `header section` of the `dialog`, containing the `title`.
    - `AlertDialog.Title`: The `title` of the `dialog`, confirming the `delete action`.
    - `AlertDialog.Footer`: The `footer section`, containing `buttons` for various actions.
    - `AlertDialog.Cancel`: The `cancel button`, allowing users to dismiss the `dialog`.
    - `AlertDialog.Action`: Action `buttons` for `delete`, `save`, and `cut`.

    **Buttons:**
    - `Trash` (`icon`): Used for the `delete` button.
    - `Save` (`icon`): Used for the `save` button.
    - `Scissors` (`icon`): Used for the `cut` button.
    - `CircleX` (`icon`): Used for the `cancel` button.

    **Event Handling:**
    - `on:click={handleSave}`: Triggers the `save action`.
    - `on:click={handleCut}`: Triggers the `cut action`.
    - `on:click={handleCancel}`: Cancels the operation.
    - `on:click={handleDelete}`: Confirms and executes the `delete action`.
    - `on:click={handleCancelDelete}`: Cancels the `delete confirmation`.
-->

<script lang="ts">
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { CircleX, Save, Scissors, Trash } from "lucide-svelte";
    import * as AlertDialog from "$lib/components/ui/shadcn-plugin/alert-dialog/index.js";
    import { createEventDispatcher } from "svelte";

    // Props
    export let message: string;
    export let isOpen: boolean;

    // Dispatch events
    const dispatch = createEventDispatcher<{
        delete: void;
        save: void;
        cancel: void;
        cancelDelete: void;
        cut: void;
    }>();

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
        dispatch("cut");
    }
</script>

<AlertDialog.Root bind:open={isOpen}>
    <div class="grid grid-cols-4 gap-4">
        <AlertDialog.Trigger let:builder>
            <Button builders={[builder]} class="text-red-600 bg-red-100 hover:bg-red-300 w-full">
                <Trash class="h-4 w-4" />
            </Button>
        </AlertDialog.Trigger>

        <AlertDialog.Action
            class="text-green-600 bg-green-100 hover:bg-green-300 w-full"
            on:click={handleSave}
        >
            <Save class="h-4 w-4" />
        </AlertDialog.Action>
        <AlertDialog.Action
            class="text-gray-800 bg-gray-300 hover:bg-gray-400 w-full"
            on:click={handleCut}
        >
            <Scissors class="h-4 w-4" />
        </AlertDialog.Action>

        <AlertDialog.Action
            class="text-gray-600 bg-gray-100 hover:bg-gray-300 w-full"
            on:click={handleCancel}
        >
            <CircleX class="h-4 w-4" />
        </AlertDialog.Action>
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
