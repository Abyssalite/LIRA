<!-- projectDialog.svelte -->
<script lang="ts">
    import BaseDialog from "$lib/components/Dialogs/BaseDialog.svelte";
    import * as fmb from "$lib/fileManagerBrowser";
    import { Input } from "$lib/components/ui/shadcn-plugin/input/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";

    export let title: string;
    export let dialogOpen: boolean;

    let newTitle = title;

    let metadata = null;
    let publisher = "";
    let speaker = "";

    // Function to load metadata when the dialog opens
    async function loadMetadata() {
        try {
            const result = await fmb.getMetaData(title);
            metadata = result;
            publisher = metadata.publisher || "";
            speaker = metadata.speaker || "";
        } catch (error) {
            console.error("Error fetching metadata:", error);
        }
    }

    // Watch for `dialogOpen` changes to load/reset data
    $: if (dialogOpen) {
        void loadMetadata();
    } else {
        // Reset fields when the dialog closes
        metadata = null;
        newTitle = title;
        publisher = "";
        speaker = "";
    }

    async function deleteProject() {
        try {
            await fmb.deleteProject(title);
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error deleting project:", error);
        }
    }

    async function saveChanges() {
        try {
            await fmb.deleteMetaData(title, "publisher");
            await fmb.deleteMetaData(title, "speaker");
            await fmb.addMetaData(title, "publisher", publisher);
            await fmb.addMetaData(title, "speaker", speaker);
            if (newTitle !== title) {
                await fmb.renameProject(title, newTitle);
            }
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error saving changes:", error);
        }
    }
</script>

<BaseDialog {title} bind:dialogOpen on:save={saveChanges} on:delete={deleteProject}>
    <div slot="content" class="grid gap-4 py-4">
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Name</Label>
            <Input bind:value={newTitle} class="col-span-3" />
        </div>
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Verlag</Label>
            <Input bind:value={publisher} class="col-span-3" />
        </div>
        <div class="grid grid-cols-4 items-center gap-4">
            <Label class="text-right">Sprecher</Label>
            <Input bind:value={speaker} class="col-span-3" />
        </div>
    </div>

    <div slot="deleteQuestion">
        Wollen Sie das Projekt {title} wirklich löschen?
    </div>
</BaseDialog>
