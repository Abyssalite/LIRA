<!-- projectDialog.svelte

 * This Svelte @component represents a dialog for managing project metadata.
 * It allows users to view and edit the project's title, publisher, and speaker information.
 * Users can also delete the project through this dialog.
 *
 * Props:
 * - `title` (string): The title of the project.
 * - `dialogOpen` (boolean): The state of the dialog (open or closed).
 *
 * Local State:
 * - `newTitle` (string): The new title for the project, initialized with the current title.
 * - `metadata` (object|null): The metadata associated with the project.
 * - `publisher` (string): The publisher of the project.
 * - `speaker` (string): The speaker of the project.
 *
 * Functions:
 * - `loadMetadata` (async): Loads metadata associated with the project title.
 * - `deleteProject` (async): Deletes the project by the current title and reloads the page.
 * - `saveChanges` (async): Saves changes to the project metadata and optionally renames the project.
 *
 * Reactive Statements:
 * - Observes `dialogOpen` to load metadata when the dialog opens and reset fields when it closes.
 *
 * Slots:
 * - `content`: Contains input fields for editing the project's title, publisher, and speaker.
 * - `deleteQuestion`: Contains the confirmation message for deleting the project.
-->
<script lang="ts">
    import BaseDialog from "$lib/components/Dialogs/BaseDialog.svelte";
    import * as fmb from "$lib/fileManagerBrowser";
    import { Input } from "$lib/components/ui/shadcn-plugin/input/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";

    // Title and dialog state for the project dialog
    export let title: string;
    export let dialogOpen: boolean;

    // Local states for dialog input fields
    let newTitle: string = title;
    let metadata = null;
    let publisher = "";
    let speaker = "";

    /**
     * Loads metadata associated with the project title.
     * This function fetches the publisher and speaker metadata.
     * If metadata is missing, it initializes them as empty strings.
     * @async
     * @returns {Promise<void>}
     */
    async function loadMetadata(): Promise<void> {
        try {
            const result = await fmb.getMetaData(title);
            metadata = result;
            publisher = metadata.publisher || "";
            speaker = metadata.speaker || "";
        } catch (error) {
            console.error("Error fetching metadata:", error);
        }
    }

    /**
     * Reactive statement: Observes `dialogOpen` to load metadata
     * when the dialog opens and reset fields when it closes.
     */
    $: if (dialogOpen) {
        void loadMetadata();
    } else {
        // Reset dialog fields when closing
        metadata = null;
        newTitle = title;
        publisher = "";
        speaker = "";
    }

    /**
     * Deletes the project by the current title and reloads the page.
     * After deletion, the dialog closes and the page reloads.
     * @async
     * @returns {Promise<void>}
     */
    async function deleteProject(): Promise<void> {
        try {
            await fmb.deleteProject(title);
            dialogOpen = false;
            location.reload();
        } catch (error) {
            console.error("Error deleting project:", error);
        }
    }

    /**
     * Saves changes to the project metadata and optionally renames the project.
     * Updates the publisher and speaker metadata, and renames the project
     * if `newTitle` differs from `title`. Closes the dialog and reloads the page.
     * @async
     * @returns {Promise<void>}
     */
    async function saveChanges(): Promise<void> {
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
