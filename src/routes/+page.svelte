<!-- PROJEKTANSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";

    // import { projects } from "./data";
    /**button with a project name that opens its page of audio files*/
    export let data;
</script>

{#each data.projects as { name }}
    <ProjectButton title={name} refLink={"/" + name} background={true} />
{/each}

<ProjectButton title="Neues Projekt" refLink="/project_create" background={false} />


<!-- test for daisyUI -->
<div class="card bg-base-100 w-96 shadow-xl">
    <figure>
      <img
        src="https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp"
        alt="Shoes" />
    </figure>
    <div class="card-body">
      <h2 class="card-title">Shoes!</h2>
      <p>If a dog chews shoes whose shoes does he choose?</p>
      <div class="card-actions justify-end">
        <button class="btn btn-primary">Buy Now</button>
      </div>
    </div>
  </div>
