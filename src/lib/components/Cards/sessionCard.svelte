<script lang="ts">
    import { onMount } from "svelte";
    import * as fm from "$lib/fileManagerBrowser";
    import { Button } from "$lib/components/ui/shadcn-plugin/button/index.js";
    import { Label } from "$lib/components/ui/shadcn-plugin/label/index.js";
    import Settings from "lucide-svelte/icons/settings";
    import * as Card from "$lib/components/ui/shadcn-plugin/card/index.js";
    import { SVELTE_URL } from "$lib/environment";

    import BaseCard from "$lib/components/Cards/BaseCard.svelte";
    import SessionDialog from "$lib/components/Dialogs/sessionDialog.svelte";

    // Session and project names, and link for the card
    export let sessionName: string;
    export let projectName: string;
    export let link: string;

    // Counting fields
    let sessionErrors: number = 0;
    let recordingLength: number = 0;

    // State for dialog visibility
    let dialogOpen = false;

    // Name of the audio file associated with the session
    let audioFileName = "";

    // Fetches the first audio file name for the given session on component mount
    onMount(async () => {
        console.log("Session selection - Project Name:", projectName);
        console.log("Session selection - Session Name:", sessionName);

        try {
            const result = await fm.listFiles(projectName);
            let files = result;

            if (files[sessionName] && files[sessionName].length > 0) {
                audioFileName = files[sessionName][0];
            } else {
                console.warn(`No audio file found for session: ${sessionName}`);
                audioFileName = "No file found";
            }
        } catch (error) {
            console.error("Error fetching audioFileName:", error);
            audioFileName = "Error fetching file";
        }

        // Fetch session stats
        if (!sessionName || !projectName) {
            console.warn("Invalid session or project name:", { sessionName, projectName });
            sessionErrors = 0;
            recordingLength = 0;
            return;
        }

        // API call to count errors and calculate recording length for the session
        try {
            console.log("Sending API request with:", {
                project: projectName,
                session: sessionName
            });

            const response = await fetch(`${SVELTE_URL}/api/v1/errorDurationCount`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    project: projectName,
                    session: sessionName
                })
            });

            if (response.ok) {
                const data = await response.json();
                console.log("API response data:", data);

                sessionErrors = data.totalErrorCount || 0;
                recordingLength = data.totalRecordingLength || 0;
            } else {
                console.error("Error fetching session data:", response.statusText);
            }
        } catch (error) {
            console.error("Error fetching session data:", error);
        }
    });
</script>

<BaseCard {link} rootClass="w-[330px] min-h-[330px] flex flex-col justify-between">
    <div slot="header" class="flex flex-col space-y-1.5 truncate">
        <Card.Title class="text-xl hover:whitespace-normal">{sessionName}</Card.Title>
    </div>

    <div slot="content">
        <form>
            <div class="grid w-full items-center gap-4">
                <div class="flex flex-col space-y-1.5 truncate">
                    <Label>Audiodatei</Label>
                    <Card.Description class="hover:whitespace-normal" title={audioFileName}
                        >{audioFileName}</Card.Description
                    >
                </div>
                <div class="flex flex-col space-y-1.5">
                    <Label>Fehler</Label>
                    <Card.Description>{sessionErrors}</Card.Description>
                </div>
                <div class="flex flex-col space-y-1.5">
                    <Label>Aufnahmedauer</Label>
                    <Card.Description>{recordingLength} min</Card.Description>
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
