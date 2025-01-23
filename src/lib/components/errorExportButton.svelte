<!--
    This Svelte @component provides a button to export project data in either AAF or Text format.
    
   - Props:
    - `projectName` (string): The name of the project to be exported.
    - `sessionName` (string): The name of the session to be exported.

    State:
    - `dialogOpen` (boolean): Controls the visibility of the export dialog.
    - `exportType` ("AAF" | "Text" | null): Stores the user's export format choice.

    Functions:
    - `handleExport`: Handles the export process, including opening the dialog, waiting for user input, fetching export data, and saving the file.
    - `fetchExportData`: Fetches the export data from the server based on the selected export type.
    - `downloadFallback`: Provides a fallback mechanism for downloading the file if the `showSaveFilePicker` API is not supported.

    Dependencies:
    - `SVELTE_URL`: The base URL for API requests.
    - `Button`: A reusable button component.
    - `showErrorToast`, `showSuccessToast`: Functions to display toast notifications.
    - `ErrorExportButtonDialog`: A dialog component for selecting the export format.
-->
<script lang="ts">
    import { SVELTE_URL } from "$lib/environment";
    import Button from "./ui/button/button.svelte";
    import { showErrorToast, showSuccessToast } from "$lib/toasts";
    import ErrorExportButtonDialog from "$lib/components/Dialogs/errorExportButtonDialog.svelte";

    export let projectName: string;
    export let sessionName: string;

    let dialogOpen = false; // Zustand für Dialog-Steuerung
    let exportType: "AAF" | "Text" | null = null; // Speichert die Benutzerwahl

    async function handleExport() {
        try {
            dialogOpen = true; // Dialog öffnen

            // Warte, bis der Benutzer eine Auswahl trifft
            await new Promise<void>((resolve) => {
                const interval = setInterval(() => {
                    if (exportType) {
                        clearInterval(interval);
                        resolve(); // Auflösen, sobald der Benutzer eine Auswahl trifft
                    }
                }, 50);
            });

            if (!exportType) {
                throw new Error("Kein Exportformat ausgewählt!");
            }

            const fileExtension = exportType === "AAF" ? "AAF" : "txt";
            const suggestedName = `${projectName}_${sessionName}.${fileExtension}`;

            if (window.showSaveFilePicker) {
                // Standard: File Picker nutzen
                const fileHandle = await window.showSaveFilePicker({
                    suggestedName,
                    types: [
                        {
                            description: "Advanced Authoring Format (AAF)",
                            accept: { "application/octet-stream": [".AAF"] }
                        },
                        {
                            description: "Textdatei",
                            accept: { "text/plain": [".txt"] }
                        }
                    ]
                });

                // API-Aufruf, um die Exportdaten zu erhalten
                const blob = await fetchExportData(exportType as "AAF" | "Text");

                // Datei schreiben
                const writableStream = await fileHandle.createWritable();
                await writableStream.write(blob);
                await writableStream.close();
                showSuccessToast("Die Datei wurde erfolgreich gespeichert!");
            } else {
                // Fallback: Download-Mechanismus
                console.warn("showSaveFilePicker wird nicht unterstützt. Fallback wird verwendet.");
                const blob = await fetchExportData(exportType as "AAF" | "Text");
                const fileExtension = exportType === "AAF" ? "AAF" : "txt";
                const fallbackFileName = `${projectName}_${sessionName}.${fileExtension}`;
                downloadFallback(blob, fallbackFileName);
                showSuccessToast("Die Datei wurde heruntergeladen!");
            }
        } catch (error) {
            console.error("Export fehlgeschlagen:", error);
            showErrorToast("Export fehlgeschlagen. Bitte versuchen Sie es erneut.");
        } finally {
            exportType = null; // Zurücksetzen für den nächsten Export
        }
    }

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
        const filePath = result.outputPath;

        const fileResponse = await fetch(`${SVELTE_URL}/${filePath}`);
        if (!fileResponse.ok) {
            throw new Error("Failed to fetch generated AAF file.");
        }

        return await fileResponse.blob();
    }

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

<Button on:click={handleExport}>Exportieren</Button>
<ErrorExportButtonDialog bind:dialogOpen bind:exportType />
