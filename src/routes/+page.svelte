<!-- PROJEKTANSICHT -->

<script lang="ts">
    import ProjectCard from "$lib/components/Cards/projectCard.svelte";
    import ProjectCardNewProject from "$lib/components/Cards/projectCardNewProject.svelte";
    // import { projects } from "./data";
    /**button with a project name that opens its page of audio files*/
    export let data;
</script>

<div class="flex flex-wrap gap-4">
    <div></div>

    <ProjectCardNewProject />
    {#each data.projects as { name }}
        <ProjectCard title={name} />
    {/each}
</div>
