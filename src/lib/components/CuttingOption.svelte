<script lang="ts">
    import * as Dialog from "$lib/components/ui/dialog";
    import { Separator } from "bits-ui";
    import { fade } from "svelte/transition";
    import { flyAndScale } from "$lib/utils";
    import { Scissors } from "lucide-svelte";
    import {
        addAction,
        clearQueue,
        removeAction,
        getQueue,
        playQueue,
        type QueueAction
    } from "$lib/queueAPI";
    import { Button } from "./ui/button";
    import { onMount } from "svelte";
    import { page } from "$app/stores";

    let project = $page.params.project_name;
    let session = $page.params.audio_id;
    let wavPath = "";
    let action: QueueAction = {
        action: "cut",
        startTime: 1,
        endTime: 10
    };
    let startTime = "";
    let endTime = "";
    let queue: QueueAction[] = [];

    onMount(async () => {
        try {
            const response = await fetch("/api/v1/getwavpath", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ project, session })
            });
            if (response.ok) {
                const data = await response.json();
                wavPath = data.wavPath;
            } else {
                console.error("Failed to get wav path");
            }
        } catch (error) {
            console.error("Error getting wav path:", error);
        }
    });

    async function handleAddAction() {
        try {
            const action: QueueAction = {
                action: "cut",
                startTime: parseFloat(startTime),
                endTime: parseFloat(endTime)
            };
            const response = await addAction(project, session, wavPath, action);
            queue = response.queue;
            console.log("Aktion hinzugefügt:", response);
        } catch (error) {
            console.error("Fehler beim Hinzufügen der Aktion:", error);
        }
    }

    async function handleRemoveAction() {
        try {
            const action: QueueAction = {
                action: "cut",
                startTime: parseFloat(startTime),
                endTime: parseFloat(endTime)
            };
            const response = await removeAction(project, session, action);
            queue = response.queue;
            console.log("Aktion entfernt:", response);
        } catch (error) {
            console.error("Fehler beim Entfernen der Aktion:", error);
        }
    }

    async function handleClearQueue() {
        try {
            const response = await clearQueue(project, session);
            queue = [];
            console.log("Warteschlange gelöscht:", response);
        } catch (error) {
            console.error("Fehler beim Löschen der Warteschlange:", error);
        }
    }

    async function handleGetQueue() {
        try {
            const response = await getQueue(project, session);
            queue = response.queue;
            console.log("Aktuelle Warteschlange:", response);
        } catch (error) {
            console.error("Fehler beim Abrufen der Warteschlange:", error);
        }
    }

    async function handlePlayQueue() {
        try {
            const response = await playQueue(project, session);
            const data = await response.json();
            console.log("Warteschlange ausgeführt:", data);
        } catch (error) {
            console.error("Fehler beim Ausführen der Warteschlange:", error);
        }
    }
</script>

<div class="flex items-center">
    <Dialog.Root>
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
                <div>
                    <!-- Eingabefelder -->
                    <label for="start-time">Startzeit (Sekunden):</label>
                    <input
                        id="start-time"
                        type="number"
                        bind:value={startTime}
                        class="w-full p-2 border"
                    />

                    <label for="end-time" class="mt-4 block">Endzeit (Sekunden):</label>
                    <input
                        id="end-time"
                        type="number"
                        bind:value={endTime}
                        class="w-full p-2 border"
                    />

                    <div class="mt-6 flex flex-col space-y-4">
                        <!-- Buttons für verschiedene Aktionen -->
                        <Button type="button" on:click={handleAddAction}>Aktion hinzufügen</Button>
                        <Button type="button" on:click={handleRemoveAction}>Aktion entfernen</Button
                        >
                        <Button type="button" on:click={handleClearQueue}
                            >Warteschlange löschen</Button
                        >
                        <Button type="button" on:click={handleGetQueue}
                            >Warteschlange abrufen</Button
                        >
                        <Button type="button" on:click={handlePlayQueue}
                            >Warteschlange ausführen</Button
                        >
                    </div>
                </div>
                <Separator.Root class="-mx-5 my-6 block h-px bg-muted" />
                <!-- Aktuelle Warteschlange anzeigen -->
                <div>
                    <h3 class="text-lg font-semibold">Aktuelle Warteschlange:</h3>
                    <ul>
                        {#each queue as action, index}
                            <li>
                                {action.action} | Startzeit: {action.startTime}, Endzeit: {action.endTime}
                            </li>
                        {/each}
                    </ul>
                </div>
            </Dialog.Header>
        </Dialog.Content>
    </Dialog.Root>
</div>
