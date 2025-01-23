<!--
    sessionDialog.svelte

    This component represents a dialog for managing session settings, including renaming the session,
    adjusting the similarity threshold, and downloading the processed WAV file. It also provides
    functionality to delete the session.

    Props:
    - sessionName (string): The name of the current session.
    - projectName (string): The name of the current project.
    - audioFileName (string): The name of the audio file associated with the session.
    - dialogOpen (boolean): A boolean indicating whether the dialog is open or closed.

    Local State:
    - title (string): The title of the dialog, initialized with the session name.
    - newName (string): The new name for the session, initialized with the session name.
    - similarityThreshold (number | null): The similarity threshold value fetched from the server.
    - newSimilarityThreshold (string): The new similarity threshold value to be saved.
    - url (string): The URL for fetching project settings.
    - projectPath (string): The path of the project.
    - audioUrl (string): The URL for downloading the audio file.

    Reactive Statements:
    - Resets `newName` to the current session name when the dialog opens.

    Functions:
    - deleteSession(): Deletes the session and reloads the page.
    - saveChanges(): Saves changes to the session name and similarity threshold, then closes the dialog.
    - saveThreshold(): Saves the similarity threshold value to the server.

    Lifecycle:
    - onMount: Fetches the similarity threshold value when the component mounts.

    Slots:
    - content: Contains the input field for renaming the session.
    - similarityThreshold: Contains the input field and buttons for adjusting the similarity threshold.
    - wavDownload: Contains the download link for the processed WAV file.
    - deleteQuestion: Contains the confirmation message for deleting the session.
-->
<!-- sessionDialog.svelte -->
<script lang="ts">
    import BaseDialog from "$lib/components/Dialogs/BaseDialog.svelte";
    import * as fmb from "$lib/fileManagerBrowser";
    import { Input } from "$lib/components/ui/shadcn-plugin/input/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import { onMount } from "svelte";
    import { SVELTE_URL } from "$lib/environment";
    import { Download } from "lucide-svelte";

    // Session properties
    export let sessionName: string;
    export let projectName: string;
    export let audioFileName: string;
    export let dialogOpen: boolean;

    // Local states for dialog fields
    let title: string = sessionName;
    let newName: string = sessionName;

    //Similarity Threshold
    let url = `${SVELTE_URL}/api/v1/fileManager/getProjectSettings?name=$
        {projectName + "/" + sessionName}`;
    //let projectData: number | null = null;
    let similarityThreshold: number | null = null;
    //let error: string | null = null;
    let newSimilarityThreshold = "";
    //let showSettings = false;

    // Construct the dynamic URL for audio download
    let projectPath = `${projectName}/${sessionName}`;
    let audioUrl = `${SVELTE_URL}/uploads/${projectPath}/${audioFileName}`;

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
        await saveThreshold();

        try {
            if (newName !== sessionName) {
                console.log("Renaming session:", projectName, sessionName, newName);
                await fmb.renameSession(projectName, sessionName, newName);
            }
            dialogOpen = false;
            //location.reload();
        } catch (error) {
            console.error("Error saving changes:", error);
        }
    }

    /**
     * Saves the similarity threshold value to the server.
     * @async
     * @returns {Promise<void>}
     */
    async function saveThreshold() {
        if (newSimilarityThreshold === "" || isNaN(parseFloat(newSimilarityThreshold))) {
            //error = "Please enter a valid number between 0 and 1.";
            return;
        }

        const thresholdValue = parseFloat(newSimilarityThreshold);
        if (thresholdValue < 0 || thresholdValue > 1) {
            //error = "The similarityThreshold must be a value between 0 and 1.";
            return;
        }

        const postUrl =
            `${SVELTE_URL}/api/v1/fileManager/setProjectSettings?name=` +
            `${projectName + "/" + sessionName}`;
        try {
            const response = await fetch(postUrl, {
                method: "POST",
                body: JSON.stringify({ similarityThreshold: thresholdValue })
            });

            //const result = await response.json();
            if (response.ok) {
                similarityThreshold = thresholdValue;
                //error = null;
            } //else {
            //error = result.error || "Failed to update similarityThreshold.";
            //}
        } catch (err) {
            console.log(err);
            //error = "Failed to update similarityThreshold.";
        }
    }

    // Similarity Threshold setup on component mount
    onMount(async () => {
        try {
            const response = await fetch(url);
            if (response.ok) {
                const data = await response.json();
                similarityThreshold = (data.similarityThreshold ?? 0) as number;
                newSimilarityThreshold = similarityThreshold.toString();
            }
        } catch (err) {
            console.error("Error fetching similarity threshold:", err);
        }
    });
</script>

<BaseDialog {title} bind:dialogOpen on:save={saveChanges} on:delete={deleteSession}>
    <!-- Name Input Section -->
    <div slot="content" class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Name</Label>
            <Input
                bind:value={newName}
                class="col-span-3 w-full p-2 bg-transparent border border-gray-300 
                rounded-md text-gray-800 focus:ring-0"
            />
        </div>
    </div>

    <!-- Similarity Threshold Input Section -->
    <div slot="similarityThreshold" class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Similarity Threshold</Label>
            <div class="col-span-3 flex items-center space-x-2">
                <input
                    class="st-input w-full p-2 bg-transparent border border-gray-300
                    rounded-md text-gray-800 focus:ring-0"
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    bind:value={newSimilarityThreshold}
                />

                <!-- Decrease Button -->
                <button
                    type="button"
                    class="p-1 rounded-full border border-gray-300 text-gray-600
                     hover:bg-gray-100 focus:outline-none"
                    aria-label="Decrease"
                    on:click={() => {
                        // Decrease the threshold, ensuring it doesn't go below the minimum (0)
                        let newValue = parseFloat(newSimilarityThreshold) - 0.1;
                        if (newValue >= 0) newSimilarityThreshold = newValue.toFixed(2);
                    }}
                >
                    <svg
                        class="w-4 h-4"
                        xmlns="http://www.w3.org/2000/svg"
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

                <!-- Increase Button -->
                <button
                    type="button"
                    class="p-1 rounded-full border border-gray-300 text-gray-600
                    hover:bg-gray-100 focus:outline-none"
                    aria-label="Increase"
                    on:click={() => {
                        // Increase the threshold, ensuring it doesn't exceed the maximum (1)
                        let newValue = parseFloat(newSimilarityThreshold) + 0.1;
                        if (newValue <= 1) newSimilarityThreshold = newValue.toFixed(2);
                    }}
                >
                    <svg
                        class="w-4 h-4"
                        xmlns="http://www.w3.org/2000/svg"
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

    <!-- processed WAV download for berliner projects-->
    <div slot="wavDownload" class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Download WAV</Label>
            {#if audioFileName}
                <a
                    download={audioFileName}
                    href={audioUrl}
                    class="flex items-center gap-2"
                    aria-label="Download WAV file"
                >
                    <Download />
                </a>
            {:else}
                <p>Keine Datei vorhanden</p>
            {/if}
        </div>
    </div>

    <div slot="deleteQuestion">
        Wollen Sie den Aufnahmetag {sessionName} wirklich löschen?
    </div>
</BaseDialog>
