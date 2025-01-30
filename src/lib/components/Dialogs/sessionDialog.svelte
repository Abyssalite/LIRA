<!--
    "This Svelte component represents a dialog for managing session settings. 
    It allows users to rename the session, adjust the similarity threshold, 
    download the processed WAV file, and delete the session. 
    The component fetches the similarity threshold value from the server when 
    it mounts and provides functions to save changes, delete the session, 
    and download the WAV file."
-->

<script lang="ts">
    import BaseDialog from "$lib/components/Dialogs/BaseDialog.svelte";
    import * as fmb from "$lib/fileManagerBrowser";
    import { Input } from "$lib/components/ui/shadcn-plugin/input/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import { onMount } from "svelte";
    import { SVELTE_URL } from "$lib/environment";
    import { Download } from "lucide-svelte";
    import { showErrorToast, showSuccessToast } from "$lib/toasts";
    import * as fm from "$lib/fileManagerBrowser";

    // Session properties
    export let sessionName: string;
    export let projectName: string;
    export let audioFileName: string;
    export let dialogOpen: boolean;

    // Local states for dialog fields
    let title: string = sessionName;
    let newName: string = sessionName;

    //Similarity Threshold
    let url = `${SVELTE_URL}/api/v1/fileManager/getProjectSettings?name=${projectName}/${title}`;
    //let projectData: number | null = null;
    let similarityThreshold: number | null = null;
    //let error: string | null = null;
    let newSimilarityThreshold = "";
    //let showSettings = false;

    //Silence Settings
    let silenceUrl = `${SVELTE_URL}/api/v1/fileManager/getProjectSettings?name=${projectName}`;
    let silenceThreshold: number | null = null;
    let newSilenceThreshold = "";
    let silenceLengthThreshold: number | null = null;
    let newSilenceLengthThreshold = "";

    console.log(url);
    console.log(silenceUrl);

    // Construct the dynamic URL for audio download
    //let projectPath = `${projectName}/${sessionName}`;
    let audioUrl = "";
    $: audioUrl =
        dialogOpen && audioFileName
            ? `${SVELTE_URL}/uploads/${projectName}/${sessionName}/${audioFileName}`
            : "";

    // console.log("AudioFileName: " + audioFileName);

    //Similarity Threshold
    onMount(async () => {
        try {
            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                //projectData = data;
                similarityThreshold = (data.similarityThreshold ?? 0) as number;
                newSimilarityThreshold = similarityThreshold.toString();

                //} else {
                //    error = data.error || "An error occurred while fetching the data.";
            }
        } catch (err) {
            console.log(err);
            //    error = "Failed to fetch the project data.";
        }

        try {
            const response = await fetch(silenceUrl);
            const data = await response.json();

            if (response.ok) {
                silenceThreshold = (data.silenceThreshold ?? 0) as number;
                newSilenceThreshold = silenceThreshold.toString();

                silenceLengthThreshold = (data.silenceLengthThreshold ?? 0) as number;
                newSilenceLengthThreshold = silenceLengthThreshold.toString();

                //} else {
                //    error = data.error || "An error occurred while fetching the data.";
            }
        } catch (err) {
            console.log(err);
            //    error = "Failed to fetch the project data.";
        }
    });

    /**
     * Reactive statement: Observes `dialogOpen` to reset
     * `newName` to the current session name when the dialog opens.
     */
    $: if (dialogOpen) {
        newName = sessionName;
        // let projectPath = `${projectName}/${sessionName}`;
        // let audioUrl = `${SVELTE_URL}/uploads/${projectPath}/${audioFileName}`;
    }

    /**
     * Deletes the session associated with the current project and session names.
     * After deletion, the dialog closes, and the page reloads.
     * @async
     * @returns {Promise<void>}
     */
    async function deleteSession(): Promise<void> {
        let files: Record<string, string> = await fm.listFiles(projectName);

        if (files[sessionName] === undefined) {
            console.error("Session nicht gefunden");
            return;
        }
        let file = files[sessionName][0] + "";

        try {
            const response = await fetch(
                SVELTE_URL + `/api/v1/vosk?file=${projectName}/${sessionName}/${file}`
            );
            const progress = await response.json();
            if (Number(progress.conversion) !== 100 || Number(progress.transcription) !== 100) {
                showErrorToast(
                    "Der Aufnahmetag kann nicht gelöscht werden, \
                    da die Transkription noch nicht abgeschlossen ist."
                );
                return;
            }
        } catch (error) {
            console.error("Fehler beim Abrufen des Fortschritts:", error);
        }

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
        await saveSilence();
        //SimilarityThreshold
        try {
            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                //projectData = data;
                similarityThreshold = (data.similarityThreshold ?? 0) as number;
                newSimilarityThreshold = similarityThreshold.toString();

                //} else {
                //   error = data.error || "An error occurred while fetching the data.";
            }
        } catch (err) {
            console.log(err);
            //error = "Failed to fetch the project data.";
        }

        //Silence Settings
        try {
            const response = await fetch(silenceUrl);
            const data = await response.json();

            if (response.ok) {
                silenceThreshold = (data.silenceThreshold ?? 0) as number;
                newSilenceThreshold = silenceThreshold.toString();

                silenceLengthThreshold = (data.silenceLengthThreshold ?? 0) as number;
                newSilenceLengthThreshold = silenceLengthThreshold.toString();

                //} else {
                //   error = data.error || "An error occurred while fetching the data.";
            }
        } catch (err) {
            console.log(err);
            //error = "Failed to fetch the project data.";
        }

        //Name
        try {
            if (newName !== sessionName) {
                console.log("Renaming session:", projectName, sessionName, newName);
                await fmb.renameSession(projectName, sessionName, newName);
            }
            dialogOpen = false;
        } catch (error) {
            console.error("Error saving changes:", error);
        }
        location.reload();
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

    async function saveSilence() {
        const silenceValue = parseFloat(newSilenceThreshold);
        const lengthValue = parseFloat(newSilenceLengthThreshold);

        //SilenceThreshold
        const postUrl =
            `${SVELTE_URL}/api/v1/fileManager/setProjectSettings?name=` + `${projectName}`;
        try {
            const response = await fetch(postUrl, {
                method: "POST",
                body: JSON.stringify({ silenceThreshold: silenceValue })
            });

            //const result = await response.json();
            if (response.ok) {
                silenceThreshold = silenceValue;
                //error = null;
            }
        } catch (err) {
            console.log(err);
        }

        //SilenceLengthThreshold
        try {
            const response = await fetch(postUrl, {
                method: "POST",
                body: JSON.stringify({ silenceLengthThreshold: lengthValue })
            });

            //const result = await response.json();
            if (response.ok) {
                silenceLengthThreshold = lengthValue;
                //error = null;
            }
        } catch (err) {
            console.log(err);
        }

        //Delete Files after Save
        await deleteSessionItems();
    }

    async function deleteSessionItems() {
        const url = `${SVELTE_URL}/api/v1/deleteSessionItems`;
        //const body = {projectName: projectName};
        const name = projectName;

        try {
            const response = await fetch(url, {
                method: "POST", // HTTP-Methode
                headers: {
                    "Content-Type": "application/json" // Content-Type für JSON
                },
                body: JSON.stringify({ projectName: name }) // Body als JSON-String
            });

            if (!response.ok) {
                console.log("Fehler beim Löschen der Dateien.");
            }

            const data = await response.json(); // Antwort als JSON verarbeiten
            console.log("Response:", data);
        } catch (error) {
            console.error("Error:", error);
        }
    }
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

    <!-- Silence Threshold Input Section -->
    <div slot="silenceThreshold" class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Silence Threshold</Label>
            <div class="col-span-3 flex items-center space-x-2">
                <input
                    class="st-input w-full p-2 bg-transparent border border-gray-300
                    rounded-md text-gray-800 focus:ring-0"
                    type="number"
                    step="1"
                    min="500"
                    max="1500"
                    bind:value={newSilenceThreshold}
                />

                <!-- Decrease Button -->
                <button
                    type="button"
                    class="p-1 rounded-full border border-gray-300 text-gray-600
                     hover:bg-gray-100 focus:outline-none"
                    aria-label="Decrease"
                    on:click={() => {
                        // Decrease the threshold, ensuring it doesn't go below the minimum (0)
                        let newValue = parseFloat(newSilenceThreshold) - 1;
                        if (newValue >= 0) newSilenceThreshold = newValue.toFixed(2);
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
                        let newValue = parseFloat(newSilenceThreshold) + 1;
                        if (newValue <= 2000) newSilenceThreshold = newValue.toFixed(2);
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

    <!-- Silence Length Threshold Input Section -->
    <div slot="silenceLengthThreshold" class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Länge der Stille in Sekunden</Label>
            <div class="col-span-3 flex items-center space-x-2">
                <input
                    class="st-input w-full p-2 bg-transparent border border-gray-300
                    rounded-md text-gray-800 focus:ring-0"
                    type="number"
                    step="0.1"
                    min="0"
                    max="30"
                    bind:value={newSilenceLengthThreshold}
                />

                <!-- Decrease Button -->
                <button
                    type="button"
                    class="p-1 rounded-full border border-gray-300 text-gray-600
                     hover:bg-gray-100 focus:outline-none"
                    aria-label="Decrease"
                    on:click={() => {
                        // Decrease the threshold, ensuring it doesn't go below the minimum (0)
                        let newValue = parseFloat(newSilenceLengthThreshold) - 0.1;
                        if (newValue >= 0) newSilenceLengthThreshold = newValue.toFixed(2);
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
                        let newValue = parseFloat(newSilenceLengthThreshold) + 0.1;
                        if (newValue <= 30) newSilenceLengthThreshold = newValue.toFixed(2);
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
                    on:click={() => {
                        showSuccessToast(`${audioFileName} heruntergeladen`);
                    }}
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
