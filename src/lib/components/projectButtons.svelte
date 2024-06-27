<script lang="ts">
    export let projectName = "dummy";
    export let refLink: string;
</script>

<!--button that opens a project's audio file page-->
<button
    class:existing-project-button={projectName !== "Neues Projekt"}
    class:new-project-button={projectName === "Neues Projekt"}
    on:click={() => window.open(refLink, "_self")}
>
    {projectName}
</button>

<style>
    .existing-project-button {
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

    .existing-project-button:hover {
        background-color: #c2410c;
    }

    .new-project-button {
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

    .new-project-button:hover {
        background-color: rgb(233, 232, 232);
    }
</style>
