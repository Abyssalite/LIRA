<script lang="ts">
    import * as Dialog from "$lib/components/ui/dialog";
    import { Separator } from "bits-ui";
    import { fade } from "svelte/transition";
    import { flyAndScale } from "$lib/utils";
    import Button from "./ui/button/button.svelte";
    import { Scissors } from "lucide-svelte";
    import { addAction, clearQueue, removeAction, getQueue } from "$lib/queueAPI";
    import { Queue, type QueueAction } from "$lib/cutQueue";

    let project = "";
    let session = "";
    let wavPath = "";
    let action: QueueAction | null = null;

    async function handleAddAction() {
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
                    Hier oder irgendwo anders Fehlerübersicht
                </Dialog.Title>
                <Separator.Root class="-mx-5 mb-6 mt-5 block h-px bg-muted" />

                <div class="flex flex-col space-y-4">
                    <div>
                        <label for="project">Project:</label>
                        <input type="text" id="project" bind:value={project} />
                    </div>
                    <div>
                        <label for="session">Session:</label>
                        <input type="text" id="session" bind:value={session} />
                    </div>
                    <div>
                        <label for="wavPath">WAV Path:</label>
                        <input type="text" id="wavPath" bind:value={wavPath} />
                    </div>
                    <div>
                        <label for="action">Action:</label>
                    </div>
                </div>

                <Dialog.Footer>
                    <Button type="submit" on:click={handleAddAction}>Add Action</Button>
                    <Button type="submit" on:click={handleClearQueue}>Clear Queue</Button>
                    <Button type="submit" on:click={handleRemoveAction}>Remove Action</Button>
                    <Button type="submit" on:click={handleGetQueue}>Get Queue</Button>
                </Dialog.Footer>
            </Dialog.Header>
        </Dialog.Content>
    </Dialog.Root>
</div>
