<script lang="ts">
    import { SVELTE_URL } from "$lib/environment";
    import Button from "./ui/button/button.svelte";
    import { showErrorToast, showSuccessToast } from "$lib/toasts";

    export let projectName: string;
    export let sessionName: string;

    async function handleExport() {
        try {
            console.log("Exporting markers for project", projectName, "and session", sessionName);
            // Simulierte AAF-Daten - Hier sollte der tatsächliche API-Call erfolgen
            const aafBlob = await fetchAAFData();

            // Speicherabfrage
            await saveFile(aafBlob);
        } catch (error) {
            console.error("Export fehlgeschlagen:", error);
            showErrorToast("Export fehlgeschlagen. Bitte versuchen Sie es erneut.");
        }
    }

    // API-Call oder Generierung von AAF-Daten
    async function fetchAAFData(): Promise<Blob> {
        try {
            const response = await fetch(`${SVELTE_URL}/api/v1/generateAAFasCFB`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    projectName,
                    sessionName
                })
            });
            if (!response.ok) {
                throw new Error(`API returned status ${response.status}: ${response.statusText}`);
            }

            // Debugging: Überprüfen, ob die Daten korrekt zurückkommen
            const blob = await response.blob();
            //console.log("AAF-Daten (Blob):", blob);

            if (blob.size === 0) {
                console.error("Die AAF-Datei ist leer. Abbruch.");
                showErrorToast("Die Datei ist leer und konnte nicht gespeichert werden.");
                return blob;
            }
            console.log("AAF-Daten erfolgreich abgerufen:", blob.size, "Bytes");
            return blob;
        } catch (error) {
            console.error("Error fetching AAF data:", error);
            throw error;
        }
    }

    // Speicherort abfragen und Datei speichern
    /*async function saveFile(aafBlob: Blob) {
        if ("showSaveFilePicker" in window) {
            try {
                const fileHandle = await (window as any).showSaveFilePicker({
                    suggestedName: `${projectName}_${sessionName}.aaf`,
                    types: [
                        {
                            description: "Advanced Authoring Format (AAF)",
                            accept: { "application/octet-stream": [".aaf"] }
                        }
                    ]
                });

                const writableStream = await fileHandle.createWritable();
                await writableStream.write(aafBlob);
                await writableStream.close();
                showSuccessToast("Die Datei wurde erfolgreich gespeichert!");
            } catch (error) {
                console.error("Fehler beim Speichern der Datei:", error);
                showErrorToast("Speichern abgebrochen oder fehlgeschlagen.");
            }
        } else {
            // Fallback: Datei als Download bereitstellen
            downloadFallback(aafBlob, `${projectName}_${sessionName}.aaf`);
        }
    }
        */
    async function saveFile(aafBlob: Blob) {
        //console.log("Speichere AAF-Datei mit Größe:", aafBlob.size);

        if (aafBlob.size === 0) {
            console.error("Die AAF-Datei ist leer. Abbruch.");
            showErrorToast("Die Datei ist leer und konnte nicht gespeichert werden.");
            return;
        }

        if (window.showSaveFilePicker) {
            try {
                const fileHandle = await window.showSaveFilePicker({
                    suggestedName: `${projectName}_${sessionName}.AAF`,
                    types: [
                        {
                            description: "Advanced Authoring Format (AAF)",
                            accept: { "application/octet-stream": [".AAF"] }
                        }
                    ]
                });

                const writableStream = await fileHandle.createWritable();
                await writableStream.write(aafBlob);
                await writableStream.close();
                showSuccessToast("Die Datei wurde erfolgreich gespeichert!");
            } catch (error) {
                console.error("Fehler beim Speichern der Datei:", error);
                showErrorToast("Speichern abgebrochen oder fehlgeschlagen.");
            }
        } else {
            // Fallback: Datei als Download bereitstellen
            downloadFallback(aafBlob, `${projectName}_${sessionName}.AAF`);
        }
    }

    function downloadFallback(aafBlob: Blob, fileName: string) {
        const blobUrl = URL.createObjectURL(aafBlob);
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
