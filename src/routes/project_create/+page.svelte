<script lang="ts">
    import Upload from "$lib/components/uploadPdf.svelte";
    import { SVELTE_URL } from "$lib/environment";
    import { showWarningToast } from "$lib/toasts";
    import { writable } from "svelte/store";

    let projectName = "";
    let speaker = "";
    let publisher = "";
    let selectedMethod = "leipzig";

    /**
     * Handles the button click for the method selection
     */
    function methodHandleButton(method: string) {
        selectedMethod = method;
    }

    // Store if the project is uploaded and complete
    let isProjectUploadComplete = writable(false);

    /**
     * Triggers an update to set upload status to complete
     */
    async function triggerUpdate() {
        isProjectUploadComplete.set(true);

        await fetch(`${SVELTE_URL}/api/v1/fileManager/setProjectSettings?name=${projectName}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                selectedMethod
            })
        });
    }
/*
    $: {
        // Trim spaces at the start and end of each input
        projectName = projectName.trim();
        speaker = speaker.trim();
        publisher = publisher.trim();
*/



        // Function to check if the input length is 100 or more
        if (projectName.length >= 100 || publisher.length >= 100 || speaker.length >= 100) {
            showWarningToast("Maximales Zeichenlimit von 100 überschritten!");
        }
    
</script>

<div class="container">
    <div class="header">
        <h1 class="text-2xl font-bold mb-4">Projekt erstellen</h1>
    </div>

    <div class="section">
        <!-- Input field for the project name -->
        <div class="input-group">
            <label for="projectName">Projektname:</label>
            <input
                type="text"
                id="projectName"
                bind:value={projectName}
                placeholder="Projektname"
                maxlength="100"
                on:blur={() => (projectName = projectName.trim())}
            />
        </div>

        <!-- Input field for the project description -->
        <div class="input-group">
            <label for="projektBeschreibung">Verlag:</label>
            <input
                type="text"
                id="projektBeschreibung"
                bind:value={publisher}
                placeholder="(optional)"
                maxlength="100"
                on:blur={() => (publisher = publisher.trim())}
            />
        </div>

        <!-- Input fields for Sprecher and Projektbeschreibung -->
        <div class="input-group">
            <label for="sprecher">Sprecher/innen:</label>
            <input
                type="text"
                id="sprecher"
                bind:value={speaker}
                placeholder="(optional)"
                maxlength="100"
                on:blur={() => (speaker = speaker.trim())}
            />
        </div>

        <!-- Select method (Berlin or Leipzig) -->
        <div class="input-group">
            <button
                class="btn-method {selectedMethod === 'leipzig' ? 'selected' : ''}"
                id="btn-leipzig"
                on:click={() => methodHandleButton("leipzig")}
            >
                Leipziger Methode
            </button>
            <button
                class="btn-method {selectedMethod === 'berlin' ? 'selected' : ''}"
                id="btn-berlin"
                on:click={() => methodHandleButton("berlin")}
            >
                Berliner Methode
            </button>
        </div>
    </div>

    <div class="section">
        <h2 class="text-xl font-semibold">Manuskript hochladen (max 2 GB)</h2>
        <Upload {projectName} {publisher} {speaker} on:projectUploadComplete={triggerUpdate} />
    </div>
    <div class="button-container">
        <button class="btn-back" on:click={() => (window.location.href = "/")}>
            Zurück zur Projektübersicht</button
        >
        <button
            class="btn-project"
            on:click={() => (window.location.href = `/${projectName}`)}
            disabled={$isProjectUploadComplete === false}
        >
            Zum erstellten Projekt: {projectName}
        </button>
    </div>
</div>

<style>
    .container {
        max-width: 800px;
        margin: 0 auto;
        padding: 1rem;
    }
    .header {
        text-align: center;
        margin-bottom: 2rem;
    }
    .section {
        margin-bottom: 2rem;
        padding: 1rem;
        border: 1px solid #e5e7eb;
        border-radius: 0.5rem;
        background-color: #f9fafb;
    }
    .section h2 {
        margin-top: 0;
    }
    .input-group {
        margin-bottom: 1rem;
    }
    .input-group label {
        display: block;
        font-weight: bold;
        margin-bottom: 0.5rem;
    }
    .input-group input {
        width: 100%;
        padding: 0.5rem;
        border: 1px solid #e5e7eb;
        border-radius: 0.25rem;
    }
    .button-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 1rem;
    }

    .btn-back {
        background-color: #c7c6c6;
        color: white;
        font-weight: bold;
        padding: 0.5rem;
        margin: 1rem 0;
        border-radius: 4px;
        border-color: #f97316;
    }
    .btn-back:hover {
        background-color: #f97316;
    }

    .btn-project {
        background-color: #f97316;
        color: white;
        font-weight: bold;
        padding: 0.5rem;
        border-radius: 4px;
    }

    .btn-project:disabled {
        background-color: #ccc;
        cursor: not-allowed;
    }

    .btn-project:hover:enabled {
        background-color: #c2410c;
    }

    .btn-method {
        background-color: #c7c6c6;
        color: white;
        font-weight: bold;
        padding: 0.5rem;
        margin: 1rem 0.6013979436%;
        border-radius: 4px;
        border-color: #f97316;
        width: 48.5%;
        text-align: center;
        transition:
            transform 0.3s ease,
            background-color 0.3s ease;
    }

    .btn-method.selected {
        background-color: #f97316;
    }

    .btn-method:hover {
        transform: scale(1.05); /* Visuelle Vergrößerung */
    }
</style>
