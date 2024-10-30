<script lang="ts">
    import { Button } from "$lib/components/ui/button/index.js";
    import * as Card from "$lib/components/ui/card/index.js";
    import Settings from "lucide-svelte/icons/settings";
    import * as fm from "$lib/fileManagerBrowser";
    import { onMount } from "svelte";
    import ProjectDialog from "$lib/components/projectDialog.svelte";

    export let title: string;

    let metadata: any = null;
    let date: string = "";

    onMount(async () => {
        try {
            const result = await fm.getMetaData(title);
            console.log("Metadata:", result);
            metadata = result;
            // date first 10 characters of creation date
            date = metadata.created.substring(0, 10);
        } catch (error) {
            console.error("Error fetching metadata:", error);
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
    class="w-[300px] h-[180px] hover:border-orange-500 hover:shadow-lg transition-all duration-300 ease-in-out"
>
    <Card.Header>
        <Card.Title>{title}</Card.Title>
        <Card.Description>{date}</Card.Description>
    </Card.Header>
    <Card.Content></Card.Content>
    <Card.Footer class="flex justify-end">
        <Button variant="outline" size="icon" on:click={openDialog}>
            <Settings />
        </Button>
    </Card.Footer>
    <!-- Importierter Dialog, der erscheint, wenn showModal true ist -->
    <ProjectDialog {title} {showModal} closeModal={closeDialog} />
</Card.Root>
