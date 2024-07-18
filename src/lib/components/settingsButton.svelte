<script lang="ts">
    import { onMount } from "svelte";
    export let title: string;

    let url = "http://localhost:5173/api/v1/fileManager/getProjectSettings?name=" + title;
    let projectData: number | null = null;
    let similarityThreshold: number | null = null;
    let error: string | null = null;
    let newSimilarityThreshold: string = "";
    let showSettings: boolean = false;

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
            error = "Failed to fetch the project data.";
        }
    });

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
            "http://localhost:5173/api/v1/fileManager/setProjectSettings?name=" +
            title +
            "&similarityThreshold=" +
            thresholdValue;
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
            error = "Failed to update similarityThreshold.";
        }
    }
</script>

<div>
    <!-- svelte-ignore a11y-click-events-have-key-events -->
    <!-- svelte-ignore a11y-no-static-element-interactions -->
    <span class="settings-icon" on:click={() => (showSettings = !showSettings)}> ⚙️</span>
    {#if showSettings}
        <div class="settings-menu box">
            {#if error}
                <div class="error">
                    <p>{error}</p>
                </div>
            {:else if projectData}
                <div>
                    <p>similarityThreshold: {similarityThreshold}</p>
                    <label>
                        Edit similarityThreshold:
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            bind:value={newSimilarityThreshold}
                        />
                    </label>
                    <button on:click={saveThreshold}>Save</button>
                </div>
            {:else}
                <div>
                    <p>Loading...</p>
                </div>
            {/if}
        </div>
    {/if}
</div>

<style>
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
    .settings-icon {
        cursor: pointer;
        font-size: 1.5em;
        padding: 0.5em;
    }
    .settings-menu {
        position: absolute;
        top: 4em;
        left: 10em;
        background-color: white;
        border: 1px solid #f97316;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        z-index: 1000;
    }
</style>
