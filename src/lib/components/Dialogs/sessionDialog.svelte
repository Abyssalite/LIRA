<!-- sessionDialog.svelte -->
<script lang="ts">
    import BaseDialog from "$lib/components/Dialogs/BaseDialog.svelte";
    import * as fmb from "$lib/fileManagerBrowser";
    import { Input } from "$lib/components/ui/shadcn-plugin/input/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";

    export let sessionName: string;
    export let projectName: string;
    export let audioFileName: string;
    export let dialogOpen: boolean;

    let title = sessionName;
    let newName = sessionName;

    // Watch for `dialogOpen` changes to load/reset data
    $: if (dialogOpen) {
        newName = sessionName;
    }

    async function deleteSession() {
        try {
            console.log("Deleting session:", audioFileName, sessionName, projectName);

            await fmb.deleteSession(projectName, sessionName);
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error deleting session:", error);
        }
    }

    async function saveChanges() {
        try {
            if (newName !== sessionName) {
                console.log("Renaming session:", projectName, sessionName, newName);
                await fmb.renameSession(projectName, sessionName, newName);
            }
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error saving changes:", error);
        }
    }
</script>

<BaseDialog {title} bind:dialogOpen on:save={saveChanges} on:delete={deleteSession}>
    <div slot="content" class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Name</Label>
            <Input bind:value={newName} class="col-span-3" />
        </div>
    </div>

    <div slot="deleteQuestion">
        Wollen Sie den Aufnahmetag {sessionName} wirklich löschen?
    </div>
</BaseDialog>
