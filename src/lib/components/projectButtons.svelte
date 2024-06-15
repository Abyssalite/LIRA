<script lang="ts">
    export let projectName = "dummy";
    export let refLink: string;
</script>

<!--button that opens a project's audio file page-->
<button
    class="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded w-full mb-1.5"
    on:click={() => window.open(refLink, "_self")}
>
    {projectName}
</button>
