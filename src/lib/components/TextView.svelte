<script lang="ts">
	import ScrollArea from "./ui/scroll-area/scroll-area.svelte";


    export let titel: String;
    export let id: string;
    
</script>

<!--
@component
A view that displays any text (bookskripts, transkripts).
-->

<div class="my-1 rounded-md border border-black" >
    <div class="m-1 px-2 py-1">
        {titel}
    </div>
    <ScrollArea class="h-[80px]" orientation="horizontal" id={id} > 
        <div class="px-5 py-3 border-black text-nowrap overflow-x-scroll rounded-md">
            Test
        </div>
    </ScrollArea>
</div>