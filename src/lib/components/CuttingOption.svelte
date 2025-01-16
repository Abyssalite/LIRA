<script lang="ts">
    import * as Dialog from "$lib/components/ui/dialog";
    import { Separator } from "bits-ui";
    import { fade } from "svelte/transition";
    import { flyAndScale } from "$lib/utils";
    import { Scissors } from "lucide-svelte";
    import { addAction, clearQueue, removeAction, getQueue, type QueueAction } from "$lib/queueAPI";
    import { Button } from "./ui/button";
    import { onMount } from "svelte";
    import {page} from "$app/stores";

    let project = $page.params.project_name;
    let session = $page.params.audio_id;
    let wavPath = "";
    let action: QueueAction | null = null;
    let startTime = "";
    let endTime = "";
    


    async function handleAddAction(startTime: number, endTime: number) {
        try {
            if (action !== null) {
                const response = await addAction(project, session, wavPath, action);
                console.log(response);
            } else {
                console.error("Action is null");
            }
        } catch (error) {
            console.error(error);
        }
    }

    async function handleRemoveAction() {
        try {
            if (action !== null) {
                const response = await removeAction(project, session, action);
                console.log(response);
            } else {
                console.error("Action is null");
            }
        } catch (error) {
            console.error(error);
        }
    }

    async function handleClearQueue() {
        try {
            const response = await clearQueue(project, session);
            console.log(response);
        } catch (error) {
            console.error(error);
        }
    }

    async function handleGetQueue() {
        try {
            const response = await getQueue(project, session);
            console.log(response);
        } catch (error) {
            console.error(error);
        }
    }

    function submitCutAction(
        event: SubmitEvent & { currentTarget: EventTarget & HTMLFormElement }
    ) {
        throw new Error("Function not implemented.");
    }
</script>

<div class="flex items-center">
    <Dialog.Root>
        <Dialog.Trigger>
            <Scissors />
        </Dialog.Trigger>
        <Dialog.Overlay class="fixed inset-0 z-50">
            <div transition:fade={{ duration: 150 }} class="absolute inset-0 bg-black/10"></div>
        </Dialog.Overlay>
        <Dialog.Content>
            <Dialog.Header>
                <Dialog.Title>Fehlerübersicht / Cutting Options</Dialog.Title>
            </Dialog.Header>
            <form on:submit|preventDefault={submitCutAction}>
                <div class="flex flex-col gap-4">
                    <div class="flex gap-2 items-center">
                        <label for="startTime">Startzeit:</label>
                        <input id="startTime" type="text" bind:value={startTime} />
                    </div>
                    <div class="flex gap-2 items-center">
                        <label for="endTime">Endzeit:</label>
                        <input id="endTime" type="text" bind:value={endTime} />
                    </div>
                </div>
                <Dialog.Footer class="flex justify-between mt-4">
                    <Button type="button" on:click={handleAddAction}>Add Action</Button>
                    <Button type="button" on:click={handleRemoveAction}>Remove Action</Button>
                    <Button type="button" on:click={handleClearQueue}>Clear Queue</Button>
                    <Button type="button" on:click={handleGetQueue}>Get Queue</Button>
                </Dialog.Footer>
            </form>
        </Dialog.Content>
    </Dialog.Root>
</div>
