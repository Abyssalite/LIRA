<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import Settings from "lucide-svelte/icons/settings";
    import * as Card from "$lib/components/ui/shadcn-plugin/card/index.js";

    import BaseCard from "$lib/components/Cards/BaseCard.svelte";
    import ProjectDialog from "$lib/components/Dialogs/projectDialog.svelte";

    // Title and link properties for the card
    export let title: string;
    export let link: string;

    // Metadata fields
    let publisher = "";
    let speaker = "";
    let sessionCount = 0;

    // Dialog open state
    let dialogOpen = false;

    // Define type for file records
    type Files = Record<string, string[]>;

    // onMount lifecycle method to fetch metadata and count sessions
    onMount(async () => {
        // Fetch metadata such as publisher and speaker
        try {
            const result = await fm.getMetaData(title);
            let metadata = result;
            publisher = metadata.publisher;
            speaker = metadata.speaker;
        } catch (error) {
            console.error("Error fetching metadata:", error);
        }

        // Fetch files and count the number of sessions
        try {
            const result = await fm.listFiles(title);
            let files: Files = result;

            // Count the total number of sessions
            sessionCount = Object.values(files).length - 1;
            console.log("Session count:", sessionCount);
        } catch (error) {
            console.error("Error fetching files:", error);
        }
    });
</script>

<BaseCard {link} rootClass="w-[330px] h-[430px]">
    <div slot="header">
        <Card.Title>{title}</Card.Title>
    </div>

    <div slot="content">
        <form>
            <div class="grid w-full items-center gap-4">
                <div class="flex flex-col space-y-1.5">
                    <Label>Verlag</Label>
                    <Card.Description>{publisher}</Card.Description>
                </div>
                <div class="flex flex-col space-y-1.5">
                    <Label>Sprecher</Label>
                    <Card.Description>{speaker}</Card.Description>
                </div>
                <div class="flex flex-col space-y-1.5">
                    <Label>Fehler</Label>
                    <Card.Description>Platzhalter</Card.Description>
                </div>
                <div class="flex flex-col space-y-1.5">
                    <Label>Gesamtlänge</Label>
                    <Card.Description>Platzhalter</Card.Description>
                </div>
                <div class="flex flex-col space-y-1.5">
                    <Label>Aufnahmetage</Label>
                    <Card.Description>{sessionCount}</Card.Description>
                </div>
            </div>
        </form>
    </div>

    <div slot="footer">
        <Button variant="outline" size="icon" on:click={() => (dialogOpen = true)}>
            <Settings size={28} />
        </Button>
        <ProjectDialog {title} bind:dialogOpen />
    </div>
</BaseCard>
