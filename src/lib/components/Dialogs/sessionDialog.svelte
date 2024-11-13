<!-- sessionDialog.svelte -->
<script lang="ts">
    import BaseDialog from "$lib/components/Dialogs/BaseDialog.svelte";
    import * as fmb from "$lib/fileManagerBrowser";
    import { Input } from "$lib/components/ui/shadcn-plugin/input/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import { onMount } from "svelte";
    import { SVELTE_URL } from "$lib/environment";

    // Session properties
    export let sessionName: string;
    export let projectName: string;
    export let audioFileName: string;
    export let dialogOpen: boolean;

    // Local states for dialog fields
    let title: string = sessionName;
    let newName: string = sessionName;

    //Similarity Threshold
    let url = `${SVELTE_URL}/api/v1/fileManager/getProjectSettings?name=${title}`;
    let projectData: number | null = null;
    let similarityThreshold: number | null = null;
    let error: string | null = null;
    let newSimilarityThreshold = "";
    let showSettings = false;

    //Similarity Threshold
    onMount(async () => {
        try {
            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                projectData = data;
                similarityThreshold = (data.similarityThreshold ?? 0) as number;
                newSimilarityThreshold = similarityThreshold.toString();
            } else {
                error = data.error || "An error occurred while fetching the data.";
            }
        } catch (err) {
            console.log(err);
            error = "Failed to fetch the project data.";
        }
    });

    /**
     * Reactive statement: Observes `dialogOpen` to reset
     * `newName` to the current session name when the dialog opens.
     */
    $: if (dialogOpen) {
        newName = sessionName;
    }

    /**
     * Deletes the session associated with the current project and session names.
     * After deletion, the dialog closes, and the page reloads.
     * @async
     * @returns {Promise<void>}
     */
    async function deleteSession(): Promise<void> {
        try {
            console.log("Deleting session:", audioFileName, sessionName, projectName);
            await fmb.deleteSession(projectName, sessionName);
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error deleting session:", error);
        }
    }

    /**
     * Saves changes to the session name by renaming it if `newName` differs from `sessionName`.
     * If renamed successfully, the dialog closes, and the page reloads.
     * @async
     * @returns {Promise<void>}
     */
    async function saveChanges(): Promise<void> {
        try {
            if (newName !== sessionName) {
                console.log("Renaming session:", projectName, sessionName, newName);
                await fmb.renameSession(projectName, sessionName, newName);
            }
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error saving changes:", error);
        }
    }

    async function saveThreshold() {
        if (newSimilarityThreshold === "" || isNaN(parseFloat(newSimilarityThreshold))) {
            error = "Please enter a valid number between 0 and 1.";
            return;
        }

        const thresholdValue = parseFloat(newSimilarityThreshold);
        if (thresholdValue < 0 || thresholdValue > 1) {
            error = "The similarityThreshold must be a value between 0 and 1.";
            return;
        }

        const postUrl =
            `${SVELTE_URL}/api/v1/fileManager/setProjectSettings?name=` +
            `${title}&similarityThreshold=${thresholdValue}`;
        try {
            const response = await fetch(postUrl, { method: "POST" });

            const result = await response.json();
            if (response.ok) {
                similarityThreshold = thresholdValue;
                error = null;
            } else {
                error = result.error || "Failed to update similarityThreshold.";
            }
        } catch (err) {
            console.log(err);
            error = "Failed to update similarityThreshold.";
        }
    }
</script>

<BaseDialog {title} bind:dialogOpen on:save={saveChanges} on:delete={deleteSession}>
    <div slot="content" class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Name</Label>
            <Input bind:value={newName} class="col-span-3" />
        </div>
    </div>

    <div slot="similarityThreshold1" class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Similarity Threshold</Label>
            <input
                class="st-input"
                type="number"
                step="0.01"
                min="0"
                max="1"
                bind:value={newSimilarityThreshold}
            />
        </div>
    </div>

    <div
        slot="similarityThreshold"
        class="grid gap-4 py-4 px-3 bg-white border border-gray-200 rounded-lg"
    >
        <div class="w-full flex justify-between items-center gap-x-3">
            <input
                class="st-input w-full p-0 bg-transparent border-0 text-gray-800 focus:ring-0
            [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                type="number"
                step="0.01"
                min="0"
                max="1"
                bind:value={newSimilarityThreshold}
            />
            <div class="flex justify-end items-center gap-x-1.5">
                <button
                    type="button"
                    class="size-6 inline-flex justify-center items-center gap-x-2 text-sm font-medium
            rounded-full border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50 focus:outline-none
           focus:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none"
                    tabindex="-1"
                    aria-label="Decrease"
                    data-hs-input-number-decrement=""
                >
                    <svg
                        class="shrink-0 size-3.5"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <path d="M5 12h14"></path>
                    </svg>
                </button>
                <button
                    type="button"
                    class="size-6 inline-flex justify-center items-center gap-x-2 text-sm font-medium
            rounded-full border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50
            focus:outline-none focus:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none"
                    tabindex="-1"
                    aria-label="Increase"
                    data-hs-input-number-increment=""
                >
                    <svg
                        class="shrink-0 size-3.5"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <path d="M5 12h14"></path>
                        <path d="M12 5v14"></path>
                    </svg>
                </button>
            </div>
        </div>
    </div>

    <div slot="deleteQuestion">
        Wollen Sie den Aufnahmetag {sessionName} wirklich löschen?
    </div>
</BaseDialog>
