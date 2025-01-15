<script lang="ts">
    import * as Dialog from "$lib/components/ui/dialog";
    import { Separator } from "bits-ui";
    import { fade } from "svelte/transition";
    import { flyAndScale } from "$lib/utils";
    import Button from "./ui/button/button.svelte";
    import { Scissors } from "lucide-svelte";

    import { addAction, clearQueue, removeAction, getQueue } from "$lib/queueAPI";

    let startTime = "";
    let endTime = "";
    let errorMessage = "";
    let successMessage = "";

    export let project: string;
    export let session: string;
    export let wavPath: string;

    async function handleAddAction() {
        try {
            if (!project || !session || !wavPath) {
                throw new Error("Projekt-, Sitzungs- oder Pfadangabe fehlt.");
            }

            const action = {
                action: "cut",
                startTime: parseFloat(startTime),
                endTime: parseFloat(endTime)
            };

            if (isNaN(action.startTime) || isNaN(action.endTime)) {
                throw new Error("Start- und Endzeit müssen gültige Zahlen sein.");
            }

            console.log("Sending Data:", { project, session, wavPath, action });

            await addAction(project, session, wavPath, action);
            successMessage = "Aktion erfolgreich hinzugefügt.";
            errorMessage = "";
            startTime = "";
            endTime = "";
        } catch (error) {
            errorMessage = `Fehler beim Hinzufügen der Aktion: ${(error as Error).message}`;
            successMessage = "";
        }
    }

    async function handleClearQueue() {
        try {
            await clearQueue(project, session);
            successMessage = "Queue erfolgreich geleert.";
            errorMessage = "";
        } catch (error) {
            errorMessage = `Fehler beim Leeren der Queue: ${(error as Error).message}`;
            successMessage = "";
        }
    }

    async function handlePlayQueue() {
        try {
            const response = await fetch(`/api/v1/cutQueue/play`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ project, session })
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error);
            }

            successMessage = "Queue erfolgreich ausgeführt.";
            errorMessage = "";
        } catch (error) {
            errorMessage = `Fehler beim Ausführen der Queue: ${(error as Error).message}`;
            successMessage = "";
        }
    }
</script>

<!-- Dialog -->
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
                    Audio Cutting Options
                </Dialog.Title>
                <Separator.Root class="-mx-5 mb-6 mt-5 block h-px bg-muted" />
            </Dialog.Header>

            <form on:submit|preventDefault={handleAddAction} class="space-y-4">
                <div class="flex flex-col gap-2">
                    <label for="startTime">Startzeit (Sekunden):</label>
                    <input
                        id="startTime"
                        type="number"
                        step="0.1"
                        min="0"
                        bind:value={startTime}
                        class="border rounded px-2 py-1"
                        required
                    />
                </div>
                <div class="flex flex-col gap-2">
                    <label for="endTime">Endzeit (Sekunden):</label>
                    <input
                        id="endTime"
                        type="number"
                        step="0.1"
                        min="0"
                        bind:value={endTime}
                        class="border rounded px-2 py-1"
                        required
                    />
                </div>
                <Button type="submit">Aktion hinzufügen</Button>
            </form>

            <div class="mt-4 flex gap-4">
                <Button on:click={handleClearQueue}>Queue leeren</Button>
                <Button on:click={handleExecuteQueue}>Queue ausführen</Button>
            </div>

            {#if errorMessage}
                <div class="mt-4 text-red-600">{errorMessage}</div>
            {/if}
            {#if successMessage}
                <div class="mt-4 text-green-600">{successMessage}</div>
            {/if}
        </Dialog.Content>
    </Dialog.Root>
</div>
