<script lang="ts">
    export let audioName = "dummy";
    export let refLink: string;
</script>

<!-- Button that opens an audio file -->
<button
    class:existing-audio-button={audioName !== "Neuer Aufnahmetag"}
    class:new-audio-button={audioName === "Neuer Aufnahmetag"}
    on:click={() => window.open(refLink, "_self")}
>
    {audioName}
</button>

<style>
    .existing-audio-button {
        display: block;
        width: 100%;
        background-color: #f97316;
        color: white;
        font-weight: bold;
        padding: 8px 16px;
        border-radius: 4px;
        margin-bottom: 6px;
        text-align: center;
    }
    .existing-audio-button:hover {
        background-color: #c2410c;
    }

    .new-audio-button {
        display: block;
        width: 100%;
        background-color: white;
        border: 2px solid #f97316;
        color: #f97316;
        font-weight: bold;
        padding: 8px 16px;
        border-radius: 4px;
        margin-bottom: 6px;
        text-align: center;
    }
    .new-audio-button:hover {
        background-color: rgb(233, 232, 232);
    }
</style>
