<!-- PROJEKTANSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";
    import ProjectCard from "$lib/components/projectCard.svelte";

    // import { projects } from "./data";
    /**button with a project name that opens its page of audio files*/
    export let data;
</script>

{#each data.projects as { name }}
    <ProjectButton title={name} refLink={"/" + name} background={true} />
{/each}

<ProjectButton title="Neues Projekt" refLink="/project_create" background={false} />

<ProjectCard/>
