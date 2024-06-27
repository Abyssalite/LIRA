<!-- PROJEKTANSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";
    // import { projects } from "./data";
    /**button with a project name that opens its page of audio files*/

    //kit.svelte.dev/docs/load

    export let data: {
        summaries: { projectName: string; title: string; audios: string; description: string }[];
    };
</script>

{#each data.summaries as { projectName, title }}
    <ProjectButton projectName={title} refLink={"/" + projectName} background={true} />
{/each}

<ProjectButton projectName="Neues Projekt" refLink="/project_create" background={false} />
