<!--
    `CuttingOption.svelte`

    This `@component` provides a `user interface` for managing `cutting options` in a `project`. 
    It includes `functionalities` to `load`, `play`, and `clear` a `queue of actions`, as well as remove individual `actions` from the `queue`.

- **Props:**
    - `None`

- **Reactive Variables:**
    - `project`: The `name` of the `project`, derived from the `page parameters`.
    - `session`: The `audio session ID`, derived from the `page parameters`.
    - `queue`: An `array` of `QueueAction objects`, representing the current `queue of actions`.
    - `isDialogOpen`: A `boolean` indicating whether the `dialog` is open.

    **Functions:**
    - `handleRemoveAction(action: QueueAction)`: Removes a specific `action` from the `queue`.
    - `handleClearQueue()`: Clears the entire `queue`.
    - `handlePlayQueue()`: Starts `playing` the `queue`.
    - `loadQueue()`: Loads the current `queue of actions`.

    **Reactive Statements:**
    - `$: if (isDialogOpen)`: Loads the `queue` when the `dialog` is opened.

    **UI Components:**
    - `Dialog.Root`: The `root component` for the `dialog`.
    - `Dialog.Trigger`: The `trigger button` for opening the `dialog`.
    - `Dialog.Overlay`: The `overlay background` for the `dialog`.
    - `Dialog.Content`: The `content container` for the `dialog`.
    - `Dialog.Header`: The `header section` of the `dialog`.
    - `Dialog.Title`: The `title` of the `dialog`.
    - `Separator.Root`: A `separator line`.
    - `Button`: A `button component` for various `actions`.
    - `Scissors`: An `icon` representing `scissors`.

    **Transitions:**
    - `fade`: A `fade transition` for the `dialog overlay`.
    - `flyAndScale`: A `custom transition` for the `dialog content`.

    **CSS Classes:**
    - `Various utility classes` for `styling` the `dialog`, `buttons`, and `queue items`.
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

    async function handlePlayQueue() {
        try {
            const response = await playQueue(project, session);
            const data = await response.json();
            console.log("Schneiden gestartet:", data); //Loggen der Antwort weil sonst Lint meckert
            showSuccessToast("Schneiden gestartet!");
        } catch (error) {
            console.error("Fehler beim Ausführen der Warteschlange:", error);
            showErrorToast("Fehler beim Starten des Schneidens.");
        }
    }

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

    // Reaktion auf das Öffnen des Dialogs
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
