<!-- PROJEKTANSICHT -->

<script lang="ts">
    import ProjectButton from "$lib/components/projectButtons.svelte";

    // import { projects } from "./data";
    /**button with a project name that opens its page of audio files*/
    export let data;

    import * as AlertDialog from "$lib/components/ui/alert-dialog";

</script>

{#each data.projects as { name }}
    <ProjectButton title={name} refLink={"/" + name} background={true} />
{/each}

<ProjectButton title="Neues Projekt" refLink="/project_create" background={false} />

<AlertDialog.Root>
  <AlertDialog.Trigger>Open</AlertDialog.Trigger>
  <AlertDialog.Content>
    <AlertDialog.Header>
      <AlertDialog.Title>Are you absolutely sure?</AlertDialog.Title>
      <AlertDialog.Description>
        This action cannot be undone. This will permanently delete your account
        and remove your data from our servers.
      </AlertDialog.Description>
    </AlertDialog.Header>
    <AlertDialog.Footer>
      <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
      <AlertDialog.Action>Continue</AlertDialog.Action>
    </AlertDialog.Footer>
  </AlertDialog.Content>
</AlertDialog.Root>