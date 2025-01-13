<script lang="ts">
    import { SVELTE_URL } from "$lib/environment";
    import Button from "./ui/button/button.svelte";
    import { showErrorToast, showSuccessToast } from "$lib/toasts";
    import { writable } from "svelte/store";

    export let projectName: string;
    export let sessionName: string;

    const exportType = writable<"AAF" | "Text">("AAF"); // Standard ist AAF

    async function handleExport() {
        try {
            console.log("Exporting markers for project", projectName, "and session", sessionName);

            const blob = await fetchAAFData();

            // DEBUG
            console.log("Fetch Data erfolgreich");

            // Speicherabfrage
            await saveFile(blob);
        } catch (error) {
            console.error("Export fehlgeschlagen:", error);
            showErrorToast("Export fehlgeschlagen. Bitte versuchen Sie es erneut.");
        }
    }

    // API-Call oder Generierung von AAF-Daten
    async function fetchAAFData(): Promise<Blob> {
        // DEBUG
        console.log("Exporting as", $exportType, "for project", projectName, "and session", sessionName);
        const response = await fetch(`${SVELTE_URL}/api/v1/parseComparator-AAF`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                projectName,
                sessionName,
                exportType: $exportType // "AAF" ? "AAF" : "Text"
            })
        });

        if (!response.ok) {
            throw new Error(`API returned status ${response.status}: ${response.statusText}`);
        }

        if ($exportType === "Text") {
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

    async function saveFile(blob: Blob) {
        if (blob.size === 0) {
            console.error("Die Datei ist leer. Abbruch.");
            showErrorToast("Die Datei ist leer und konnte nicht gespeichert werden.");
            return;
        }

        if (window.showSaveFilePicker) {
            try {
                const fileHandle = await window.showSaveFilePicker({
                    suggestedName: `${projectName}_${sessionName}.${$exportType === "AAF" ? "AAF" : "txt"}`,
                    types: [
                        {
                            description:
                                $exportType === "AAF"
                                    ? "Advanced Authoring Format (AAF)"
                                    : "Textdatei",
                            accept: {
                                "application/octet-stream": [".AAF"],
                                "text/plain": [".txt"]
                            }
                        }
                    ]
                });

                const writableStream = await fileHandle.createWritable();
                await writableStream.write(blob);
                await writableStream.close();
                showSuccessToast("Die Datei wurde erfolgreich gespeichert!");
            } catch (error) {
                console.error("Fehler beim Speichern der Datei:", error);
                showErrorToast("Speichern abgebrochen oder fehlgeschlagen.");
            }
        } else {
            downloadFallback(
                blob,
                `${projectName}_${sessionName}.${$exportType === "AAF" ? "AAF" : "txt"}`
            );
        }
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

<div>
    <label>
        <input type="radio" bind:group={$exportType} value="AAF" /> AAF-Export
    </label>
    <label>
        <input type="radio" bind:group={$exportType} value="Text" /> Text-Export
    </label>
</div>

<Button on:click={handleExport}>Exportieren</Button>
