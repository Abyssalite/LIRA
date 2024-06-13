<script lang="ts">
    import { onMount } from 'svelte';
    import ScrollArea from "./ui/scroll-area/scroll-area.svelte";

    export let titel: string;
    export let id: string;

    interface WordData {
        word: string;
        status: string;
        similarity?: number;
        comparedTo?: string;
    }

    let filteredWords: WordData[] = [];
    let manuscript: string[] = [];

    onMount(async () => {
        try {
            const response = await fetch('/test.json');
            if (!response.ok) {
                throw new Error('Netzwerkantwort war nicht ok');
            }
            const data: WordData[] = await response.json();
            filteredWords = data.filter((item: WordData) => 
                item.status === "ok" || 
                item.status === "extra in audio" || 
                item.status === "wrong in audio"
            );
            
            manuscript = data.map((item: WordData) => {
                if (item.status === "ok") {
                    return item.comparedTo ?? item.word;
                } else if (item.status === "missing in audio") {
                    return item.word;
                } else if (item.status === "wrong in audio") {
                    return item.comparedTo ?? item.word;
                } else {
                    return "";
                }
            }).filter(word => word !== "");

            console.log('Gefilterte Wörter:', filteredWords);
            console.log('Manuskript:', manuscript);
        } catch (error) {
            console.error('Fehler beim Laden der JSON-Datei:', error);
        }
    });
</script>

<!--
@component
A view that displays any text (bookskripts, transkripts).
-->

<div class="my-1 rounded-md border border-black">
    <div class="m-1 px-2 py-1">
        {titel}
    </div>
    <ScrollArea class="h-[80px]" orientation="horizontal" id={id}> 
        <div class="px-5 py-3 border-black text-nowrap rounded-md">
            {#each filteredWords as word}
                <span>{word.word} </span>
            {/each}
        </div>
    </ScrollArea>
</div>

<!-- Manuskript-Anzeige -->
<div class="my-1 rounded-md border border-black mt-4">
    <div class="m-1 px-2 py-1">
        Manuskript
    </div>
    <ScrollArea class="h-[80px]" orientation="horizontal" id={id + "-manuscript"}> 
        <div class="px-5 py-3 border-black text-nowrap rounded-md">
            {#each manuscript as word}
                <span>{word} </span>
            {/each}
        </div>
    </ScrollArea>
</div>
