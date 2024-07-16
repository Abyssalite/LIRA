<script lang="ts">
    import { onMount } from "svelte";
    export let title: string;

    let url = "http://localhost:5173/api/v1/fileManager/getProjectSettings?name=" + title;
    let projectData: any = null;
    let similarityThreshold: number | null = null;
    let error: string | null = null;
    let newSimilarityThreshold: string = "";

    onMount(async () => {
        try {
            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                projectData = data;
                similarityThreshold = data.similarityThreshold ?? 0;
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

{#if error}
    <div class="box error">
        <p>{error}</p>
    </div>
{:else if projectData}
    <div class="box">
        <p>similarityThreshold: {similarityThreshold}</p>
        <label>
            Edit similarityThreshold:
            <input type="number" step="0.01" min="0" max="1" bind:value={newSimilarityThreshold} />
        </label>
        <button on:click={saveThreshold}>Save</button>
    </div>
{:else}
    <div class="box">
        <p>Loading...</p>
    </div>
{/if}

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
</style>
