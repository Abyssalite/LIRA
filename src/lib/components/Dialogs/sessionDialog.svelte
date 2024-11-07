<!-- projectDialog.svelte -->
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

    async function deleteSession() {
        try {
            console.log("Deleting session:", audioFileName, sessionName, projectName);
        
            await fmb.deleteFile(audioFileName , sessionName, projectName);
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error deleting session:", error);
        }
    }

    // TODO: Save changes - es fehlen noch die Funktionen dafür in fileManagerBrowser
    // (auch renameProject!!! - fileManger Funktion funktioniert hier nicht)
    async function saveChanges() {
        try {
            //await fmb.renameSession(projectName, sessionName, audioFileName);
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error saving changes:", error);
        }
    }
</script>

<BaseDialog {title} {dialogOpen} on:save={saveChanges} on:delete={deleteSession}>
        <div slot="content" class="grid gap-4 py-4">
            <div class="grid grid-cols-4 items-center gap-4">
                <Label class="text-right">Name</Label>
                <Input value={title} class="col-span-3" />
            </div>
        </div>


        <div slot="deleteQuestion">
            Wollen Sie den Aufnahmetag {title} wirklich löschen?
        </div>
</BaseDialog>
