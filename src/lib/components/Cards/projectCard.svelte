<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import Settings from "lucide-svelte/icons/settings";
    import * as Card from "$lib/components/ui/shadcn-plugin/card/index.js";
    import { SVELTE_URL } from "$lib/environment";

    import BaseCard from "$lib/components/Cards/BaseCard.svelte";
    import ProjectDialog from "$lib/components/Dialogs/projectDialog.svelte";

    // Title and link properties for the card
    export let title: string;
    export let link: string;

    // Metadata fields
    let publisher = "";
    let speaker = "";

    // Counting fields
    let projectErrors = 0;
    let totalRecordingLength = 0;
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

        // Count the number of errors in the project API?

        // Fetch files and count the number of sessions
        let sessionNames: string[] = [];
        try {
            const result = await fm.listFiles(title);
            let files: Files = result;

            // Count the total number of sessions
            sessionNames = Object.keys(files);
            sessionCount = sessionNames.length;
        } catch (error) {
            console.error("Error fetching files:", error);
        }

        // API call to count errors and calculate recording length for all sessions
        try {
            console.log("POST request payload:", {
                project: title,
                sessions: sessionNames
            });

            console.log("---------------------------");

            const response = await fetch(`${SVELTE_URL}/api/v1/errorDurationCount`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    project: title,
                    sessions: sessionNames
                })
            });

            if (!response.ok) {
                throw new Error(`API error: ${await response.text()}`);
            }

            const data = await response.json();
            projectErrors = data.totalErrorCount || 0;
            totalRecordingLength = data.totalRecordingLength || 0;
            
        } catch (error) {
            console.error("Error fetching project errors:", error);
            projectErrors = 0;
            totalRecordingLength = 0;
        }
    });
</script>

<BaseCard {link} rootClass="w-[330px] min-h-[420px] flex flex-col justify-between">
    <div slot="header" class="flex flex-col space-y-1.5 truncate">
        <Card.Title class="hover:whitespace-normal">{title}</Card.Title>
    </div>

    <div slot="content">
        <form>
            <div class="grid w-full items-center gap-4">
                <div class="flex flex-col space-y-1.5 truncate">
                    <Label>Verlag</Label>
                    <Card.Description class="hover:whitespace-normal">{publisher}</Card.Description>
                </div>
                <div class="flex flex-col space-y-1.5 truncate">
                    <Label>Sprecher</Label>
                    <Card.Description class="hover:whitespace-normal">{speaker}</Card.Description>
                </div>
                <div class="flex flex-col space-y-1.5">
                    <Label>Fehler</Label>
                    <Card.Description>{projectErrors}</Card.Description>
                </div>
                <div class="flex flex-col space-y-1.5">
                    <Label>Gesamtlänge</Label>
                    <Card.Description>{totalRecordingLength} min</Card.Description>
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
