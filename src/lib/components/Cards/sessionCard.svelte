<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import Settings from "lucide-svelte/icons/settings";
    import * as Card from "$lib/components/ui/shadcn-plugin/card/index.js";

    import BaseCard from "$lib/components/Cards/BaseCard.svelte";
    import SessionDialog from "$lib/components/Dialogs/sessionDialog.svelte";

    export let sessionName: string;
    export let projectName: string;
    export let link: string;

    let dialogOpen = false;

    let audioFileName = "";

    onMount(async () => {
        // Fetch metadata / speaker TODO: Fetch more metadata
        try {
            const result = await fm.listFiles(projectName);
            let files = result;
            audioFileName = files[sessionName][0];
        } catch (error) {
            console.error("Error fetching audioFileName:", error);
        }
    });
</script>

<BaseCard {link} rootClass="w-[330px] h-[220px]">
    <div slot="header" style="max-height: 3.1em; overflow: auto;">
        <Card.Title class="text-xl">{sessionName}</Card.Title>
    </div>

    <div slot="content" style="max-height: 3.4em; overflow:auto;">
        <form>
            <div class="grid w-full items-center gap-4">
                <div class="flex flex-col space-y-1.5">
                    <Label>Audiodatei</Label>
                    <Card.Description>{audioFileName}</Card.Description>
                </div>
            </div>
        </form>
    </div>

    <div slot="footer">
        <Button variant="outline" size="icon" on:click={() => (dialogOpen = true)}>
            <Settings size={28} />
        </Button>
        <SessionDialog {sessionName} {projectName} {audioFileName} bind:dialogOpen />
    </div>
</BaseCard>
