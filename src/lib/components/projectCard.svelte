<script lang="ts">
    import { Button } from "$lib/components/ui/button/index.js";
    import * as Card from "$lib/components/ui/card/index.js";
    import Settings from "lucide-svelte/icons/settings";
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import ProjectDialog from "$lib/components/projectDialog.svelte";
    import { Label } from "$lib/components/ui/label/index.js";

    export let title: string;

    let speaker: string = "";
    let sessionCount: number = 0;

    onMount(async () => {

        // Fetch metadata / speaker
        try {
            const result = await fm.getMetaData(title);
            console.log("Metadata:", result);
            let metadata = result;
            speaker = metadata.sprecher;
        } catch (error) {
            console.error("Error fetching metadata:", error);
        }

        // Count the number of sessions
        try {
            const result = await fm.listFiles(title);
            console.log("Metadata:", result);
            let files: { [key: string]: any[] } = result;
            console.log("Files:", files);
            // Count the total number of files (-1 because of the manuscript file)
            sessionCount = Object.values(files).reduce((count, fileArray) => count + fileArray.length , 0) - 1;
            console.log("Session count:", sessionCount);
        } catch (error) {
            console.error("Error counting sessions:", error);
        }

    });

    let showModal = false;

    // Funktion, um den Dialog zu öffnen
    function openDialog() {
        showModal = true;
    }

    // Funktion, um den Dialog zu schließen
    function closeDialog() {
        showModal = false;
    }
</script>

<Card.Root
    class="w-[300px] h-[430px] hover:border-orange-500 hover:shadow-lg transition-all duration-300 ease-in-out"
>
    <a href={"/" + title}>
        <!-- TODO: Link to project page -->
        <Card.Header>
            <Card.Title class="text-xl">{title}</Card.Title>
        </Card.Header>
        <Card.Content>
            <form>
                <div class="grid w-full items-center gap-4">
                    <div class="flex flex-col space-y-1.5">
                        <Label>Verlag</Label>
                        <Card.Description>Placeholder</Card.Description>
                    </div>
                    <div class="flex flex-col space-y-1.5">
                        <Label>Sprecher</Label>
                        <Card.Description>{speaker}</Card.Description>
                    </div>
                    <div class="flex flex-col space-y-1.5">
                        <Label>Fehler</Label>
                        <Card.Description>Placeholder</Card.Description>
                    </div>
                    <div class="flex flex-col space-y-1.5">
                        <Label>Gesamtlänge</Label>
                        <Card.Description>Placeholder</Card.Description>
                    </div>
                    <div class="flex flex-col space-y-1.5">
                        <Label>Aufnahmetage?</Label>
                        <Card.Description>{sessionCount}</Card.Description>
                    </div>
                </div>
            </form>
        </Card.Content>
    </a>
    <Card.Footer class="flex justify-end">
        <Button variant="outline" size="icon" on:click={openDialog}>
            <Settings size={28} />
        </Button>
    </Card.Footer>

    <ProjectDialog {title} {showModal} closeModal={closeDialog} />
</Card.Root>
