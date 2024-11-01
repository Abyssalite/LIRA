<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { Button } from "$lib/components/ui/button/index.js";
    import { Label } from "$lib/components/ui/label/index.js";
    import * as Card from "$lib/components/ui/card/index.js";
    import Settings from "lucide-svelte/icons/settings";

    import ProjectDialog from "$lib/components/projectDialog.svelte";

    export let title: string;

    let speaker = "";
    let sessionCount = 0;

    let dialogOpen = false;

    type Files = Record<string, string[]>;

    onMount(async () => {
        // Fetch metadata / speaker TODO: Fetch more metadata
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
            console.log("Files:", result);
            let files: Files = result;
            console.log("Files:", files);

            // Count the total number of files
            sessionCount = Object.values(files).length - 1;
            console.log("Session count:", sessionCount);
        } catch (error) {
            console.error("Error fetching files:", error);
        }
    });
</script>

<Card.Root
    class="w-[300px] h-[430px] hover:border-orange-500 
    hover:shadow-lg transition-all duration-300 ease-in-out"
>
    <a href={"/" + title}>
        <!-- TODO: Link to project page-->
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
        <Button variant="outline" size="icon" on:click={() => (dialogOpen = true)}>
            <Settings size={28} />
        </Button>
    </Card.Footer>

    <ProjectDialog {title} bind:dialogOpen />
</Card.Root>
