<!-- PROJEKTANSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";
    /**button with a project name that opens its page of audio files*/

    //kit.svelte.dev/docs/load

    export let data: {
        summaries: { project_name: string; title: string; audios: string; description: string }[];
    };
</script>

<h1 class="text-xl">Willkommen!!</h1>
<p>Hier entsteht die Projektansicht.</p>

{#each data.summaries as { project_name, title }}
    <ProjectButton projectName={title} refLink={"/" + project_name} />
{/each}

<ProjectButton projectName="Neues Projekt" refLink="/project_create" />
