<!--
"This Svelte @component renders a settings button that allows users to 
view and update the similarity threshold for a specific project. 
The component fetches project settings from an API endpoint 
when mounted and provides a settings menu to input and save a new similarity threshold value."
-->

<script lang="ts">
    import { SVELTE_URL } from "$lib/environment";
    import Settings from "lucide-svelte/icons/settings";
    import { onMount } from "svelte";
    export let title: string;

    let url = `${SVELTE_URL}/api/v1/fileManager/getProjectSettings?name=${title}`;
    let projectData: number | null = null;
    let similarityThreshold: number | null = null;
    let error: string | null = null;
    let newSimilarityThreshold = "";
    let showSettings = false;

    onMount(async () => {
        try {
            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                projectData = data;
                similarityThreshold = (data.similarityThreshold ?? 0) as number;
                newSimilarityThreshold = similarityThreshold.toString();
            } else {
                error = data.error || "Fehler beim Laden der Projektdaten.";
            }
        } catch (err) {
            console.log(err);
            error = "Fehler beim Laden der Projektdaten.";
        }
    });

    async function saveThreshold() {
        if (newSimilarityThreshold === "" || isNaN(parseFloat(newSimilarityThreshold))) {
            error = "Bitte eine gültige Zahl zwischen 0 und 1 eingeben.";
            return;
        }

        const thresholdValue = parseFloat(newSimilarityThreshold);
        if (thresholdValue < 0 || thresholdValue > 1) {
            error = "Der Ähnlichkeitsschwellwert muss ein Wert zwischen 0 und 1 sein.";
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
                error = result.error || "Fehler beim Aktualisieren des Ähnlichkeitsschwellwerts.";
            }
        } catch (err) {
            console.log(err);
            error = "Fehler beim Aktualisieren des Ähnlichkeitsschwellwerts.";
        }
    }
</script>

<!-- 
@component
This component displays a settings icon that, when clicked, 
shows a menu with the current similarityThreshold value.
The Filemanager API is used to fetch and update the similarityThreshold value.
-->

<div class="settings-container">
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <div class="settings-icon" on:click={() => (showSettings = !showSettings)}>
        <Settings />
    </div>
    <!-- <span class="settings-icon" on:click={() => (showSettings = !showSettings)}> ⚙️</span> -->
    {#if showSettings}
        <div class="settings-menu box">
            {#if error}
                <div class="error">
                    <p>{error}</p>
                </div>
            {:else if projectData}
                <div>
                    <p>Aktueller Ähnlichkeitsschwellwert: {similarityThreshold}</p>
                    <label>
                        <hr class="separator" />
                        <b>Ähnlichkeitsschwellwert:</b>
                        <input
                            class="st-input"
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            bind:value={newSimilarityThreshold}
                        />
                    </label>
                    <button class="save-button" on:click={saveThreshold}><b>Speichern</b></button>
                </div>
            {:else}
                <div>
                    <p>Lädt...</p>
                </div>
            {/if}
        </div>
    {/if}
</div>

<style>
    .save-button {
        border-width: 1px;
        border-color: black;
        border-radius: 10%;
        padding: 5px;
    }
    .save-button:hover {
        background-color: #f97316;
        color: white;
    }
    .st-input {
        border-width: 1px;
    }
    .separator {
        margin-top: 10px;
        margin-bottom: 10px;
    }
    .box {
        border: 1px solid #ccc;
        padding: 1em;
        margin: 1em 0;
        border-radius: 8px;
        background-color: #f9f9f9;
    }
    .error {
        color: red;
    }
    .settings-container {
        position: relative;
        display: inline-block;
    }
    .settings-icon {
        display: inline-block;
        width: auto;
        cursor: pointer;
        font-size: 1.5em;
        padding: 0.5em;
    }
    .settings-menu {
        position: absolute;
        top: 0;
        left: 100%;
        margin-left: 0.5em;
        min-width: 300px;
        background-color: white;
        border: 1px solid #f97316;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        z-index: 999;
    }
</style>
