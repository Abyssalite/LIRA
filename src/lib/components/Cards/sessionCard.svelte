<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import Settings from "lucide-svelte/icons/settings";
    import * as Card from "$lib/components/ui/shadcn-plugin/card/index.js";

    import BaseCard from "$lib/components/Cards/BaseCard.svelte";
    import SessionDialog from "$lib/components/Dialogs/sessionDialog.svelte";

    // Session and project names, and link for the card
    export let sessionName: string;
    export let projectName: string;
    export let link: string;

    // State for dialog visibility
    let dialogOpen = false;

    // Name of the audio file associated with the session
    let audioFileName = "";

    // Fetches the first audio file name for the given session on component mount
    onMount(async () => {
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
                <div class="flex flex-col space-y-1.5 truncate">
                    <Label>Audiodatei</Label>
                    <Card.Description class="hover:whitespace-normal" title={audioFileName}
                        >{audioFileName}</Card.Description
                    >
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
