<!-- PROJEKTANSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";

    // import { projects } from "./data";
    /**button with a project name that opens its page of audio files*/
    export let data;

</script>

  {#each data.project as project}
    <ProjectButton projectName={project.name} refLink={"/" + project.name} />
  {/each}

<ProjectButton projectName="Neues Projekt" refLink="/project_create" />


