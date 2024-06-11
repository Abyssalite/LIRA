<script lang="ts">
	export let projectName: String = "dummy";
</script>

<link href="./css/tailwind.css" rel="stylesheet">

<!--button that opens a project-->
<button class="bg-orange-500 hover:bg-orange-700 text-white font-bold py-2 px-4 rounded w-full mb-1.5"
    on:click={() => window.open("/1","_self")}>
    {projectName}
</button>