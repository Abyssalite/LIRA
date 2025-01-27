<!--
   "This Svelte @component provides a user interface for managing cutting options in a project. 
   It includes functionalities to load, play, and clear a queue of actions, 
   as well as remove individual actions from the queue. 
   The component also handles the loading of the queue when the dialog is opened 
   and provides various UI components and transitions for a seamless user experience."
-->

<script lang="ts">
    import * as Dialog from "$lib/components/ui/dialog";
    import { Separator } from "bits-ui";
    import { fade } from "svelte/transition";
    import { flyAndScale } from "$lib/utils";
    import { Scissors } from "lucide-svelte";
    import { clearQueue, removeAction, getQueue, playQueue, type QueueAction } from "$lib/queueAPI";
    import { Button } from "./ui/button";
    import { page } from "$app/stores";
    import { showSuccessToast, showErrorToast } from "../toasts";

    let project = $page.params.project_name;
    let session = $page.params.audio_id;
    let queue: QueueAction[] = [];
    let isDialogOpen = false; // Zustand für das Dialogfenster

    /* Handles the removal of a specific action from the queue.
         @param {QueueAction} action - The action to be removed from the queue.
*/
    async function handleRemoveAction(action: QueueAction) {
        try {
            const response = await removeAction(project, session, action);
            queue = response.queue;
            showSuccessToast("Aktion entfernt.");
        } catch (error) {
            console.error("Fehler beim Entfernen der Aktion:", error);
            showErrorToast("Fehler beim Entfernen der Aktion.");
        }
    }
    /* Handles the clearing of the queue.
     */
    async function handleClearQueue() {
        try {
            await clearQueue(project, session);
            queue = [];
            showSuccessToast("Warteschlange gelöscht.");
        } catch (error) {
            console.error("Fehler beim Löschen der Warteschlange:", error);
            showErrorToast("Fehler beim Löschen der Warteschlange.");
        }
    }

    /* Handles the playing of the queue. */
    async function handlePlayQueue() {
        try {
            const data = await playQueue(project, session);
            queue = data.queue;
            showSuccessToast("Schnitt erfolgreich! Warteschlange gelöscht.");
            await clearQueue(project, session);
            location.reload();
        } catch (error) {
            console.error("Fehler beim Ausführen der Warteschlange:", error);
            showErrorToast("Fehler beim Starten des Schneidens.");
        }
    }
    /* Loads the queue from the server. */
    async function loadQueue() {
        try {
            const response = await getQueue(project, session);
            queue = response.queue;
            console.log("Warteschlange geladen:", queue);
        } catch (error) {
            console.error("Fehler beim Abrufen der Warteschlange:", error);
            showErrorToast("Fehler beim Laden der Warteschlange.");
        }
    }

    $: if (isDialogOpen) {
        loadQueue();
    }
</script>

<div class="flex items-center">
    <Dialog.Root bind:open={isDialogOpen}>
        <Dialog.Trigger><Scissors /></Dialog.Trigger>
        <Dialog.Overlay
            transition={fade}
            transitionConfig={{ duration: 150 }}
            class="fixed inset-0 z-50 bg-black/10"
        />
        <Dialog.Content
            transition={flyAndScale}
            class="fixed left-[50%] top-[50%] z-50 w-full max-w-[94%] 
            translate-x-[-50%] translate-y-[-50%] rounded-card-lg border 
            bg-background p-5 shadow-popover outline-none sm:max-w-[490px] md:w-full"
        >
            <Dialog.Header>
                <Dialog.Title
                    class="flex w-full items-center justify-center text-lg 
                    font-semibold tracking-tight"
                >
                    Schneideoptionen verwalten
                </Dialog.Title>
                <Separator.Root class="-mx-5 mb-6 mt-5 block h-px bg-muted" />
                <div class="mt-6 flex flex-col space-y-4">
                    <Button type="button" on:click={handlePlayQueue}>Fehler rausschneiden</Button>
                    <Button type="button" on:click={handleClearQueue}>Warteschlange löschen</Button>
                </div>
                <Separator.Root class="-mx-5 my-6 block h-px bg-muted" />
                <div>
                    <h3 class="text-lg font-semibold">Aktuelle Warteschlange:</h3>
                    <div class="max-h-60 overflow-y-auto border border-gray-300 rounded-md p-2">
                        <ul>
                            {#each queue as action, index}
                                <li
                                    class="flex justify-between items-center p-2 bg-gray-{index %
                                        2 ===
                                    0
                                        ? '100'
                                        : '200'} rounded-md mb-1"
                                >
                                    <span class="flex-1">
                                        <!-- eslint-disable-next-line -->
                                        {action.action} | Start: {action.startTime}, Ende: {action.endTime}
                                    </span>
                                    <Button
                                        type="button"
                                        on:click={() => handleRemoveAction(action)}
                                        class="text-xs px-1 py-0.5 text-center 
                                        flex items-center justify-center h-6 w-12"
                                    >
                                        löschen
                                    </Button>
                                </li>
                            {/each}
                        </ul>
                    </div>
                </div>
            </Dialog.Header>
        </Dialog.Content>
    </Dialog.Root>
</div>
