<!--
    "This Svelte @component provides a button to export project data in either AAF or Text format. 
    It handles the export process, including opening a dialog, 
    fetching export data, and saving the file. 
    The component also provides a fallback mechanism for downloading the file 
    if the showSaveFilePicker API is not supported."
-->
<script lang="ts">
    import { SVELTE_URL } from "$lib/environment";
    import { showErrorToast, showSuccessToast } from "$lib/toasts";
    import ErrorExportButtonDialog from "$lib/components/Dialogs/errorExportButtonDialog.svelte";

    export let projectName: string;
    export let sessionName: string;

    /**
     * State to control the visibility of the export dialog.
     */
    let dialogOpen = false;

    /**
     * Stores the user's selected export type: "AAF" or "Text".
     */
    let exportType: "AAF" | "Text" | null = null;

    /**
     * Handles the export process by opening the dialog, waiting for user input,
     * and exporting the data in the chosen format.
     */
    async function handleExport() {
        if (dialogOpen) {
            return; // Prevents reopening the dialog while it is already open
        }

        dialogOpen = true; // Open the dialog

        try {
            // Wait for the user to select an export type
            await new Promise<void>((resolve) => {
                const interval = setInterval(() => {
                    if (exportType) {
                        clearInterval(interval);
                        resolve(); // Resolve once the user makes a selection
                    } else if (!dialogOpen) {
                        clearInterval(interval); // Exit if the dialog is closed
                    }
                }, 50);
            });

            if (!exportType) {
                throw new Error("No export format selected!");
            }

            const fileExtension = exportType === "AAF" ? "AAF" : "txt";
            const suggestedName = `${projectName}_${sessionName}.${fileExtension}`;

            if (window.showSaveFilePicker) {
                // Use the File Picker API
                const fileHandle = await window.showSaveFilePicker({
                    suggestedName,
                    types: [
                        {
                            description: "Advanced Authoring Format (AAF)",
                            accept: { "application/octet-stream": [".AAF"] }
                        },
                        {
                            description: "Text file",
                            accept: { "text/plain": [".txt"] }
                        }
                    ]
                });

                // Fetch export data from the API
                const blob = await fetchExportData(exportType as "AAF" | "Text");

                // Write the file using the File System API
                const writableStream = await fileHandle.createWritable();
                await writableStream.write(blob);
                await writableStream.close();
                showSuccessToast("File saved successfully!");
            } else {
                // Fallback mechanism for unsupported browsers
                console.warn("showSaveFilePicker is not supported. Using fallback.");
                const blob = await fetchExportData(exportType as "AAF" | "Text");
                const fallbackFileName = `${projectName}_${sessionName}.${fileExtension}`;
                downloadFallback(blob, fallbackFileName);
                showSuccessToast("File downloaded successfully!");
            }
        } catch (error) {
            console.error("Export failed:", error);
            showErrorToast("Export failed. Please try again.");
        } finally {
            dialogOpen = false; // Reset dialog state
            exportType = null; // Reset user selection
        }
    }

    /**
     * Fetches the export data from the server in the specified format.
     *
     * @param exportType - The type of export ("AAF" or "Text").
     * @returns A Blob containing the exported data.
     * @throws An error if the server request fails or the file cannot be fetched.
     */
    async function fetchExportData(exportType: "AAF" | "Text"): Promise<Blob> {
        const response = await fetch(`${SVELTE_URL}/api/v1/parseComparator-AAF`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                projectName,
                sessionName,
                exportType
            })
        });

        if (!response.ok) {
            throw new Error(`API returned status ${response.status}: ${response.statusText}`);
        }

        if (exportType === "Text") {
            const textData = await response.text();
            return new Blob([textData], { type: "text/plain" });
        }

        const result = await response.json();

        // Remove the "uploads/" prefix from "outputPath"
        const filePath = result.outputPath.replace(/^uploads\//, "");

        // const fileResponse = await fetch(`${SVELTE_URL}/${filePath}`); // for local use only
        const fileResponse = await fetch(
            `${SVELTE_URL}/api/v1/audio-errors?file=${encodeURIComponent(filePath)}`
        ); // for docker and local use

        if (!fileResponse.ok) {
            throw new Error("Failed to fetch generated AAF file.");
        }

        return await fileResponse.blob();
    }

    /**
     * Provides a fallback mechanism for downloading files by creating a temporary
     * anchor element and triggering a download.
     *
     * @param blob - The data blob to be downloaded.
     * @param fileName - The name of the file to be downloaded.
     */
    function downloadFallback(blob: Blob, fileName: string) {
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
    }
</script>

<!-- Button to trigger the export dialog -->
<button on:click={handleExport}>Marker exportieren</button>

<!-- Dialog for export format selection -->
<ErrorExportButtonDialog bind:dialogOpen bind:exportType />
