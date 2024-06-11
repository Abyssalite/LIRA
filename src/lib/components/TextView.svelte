<script lang="ts">
	import ScrollArea from "./ui/scroll-area/scroll-area.svelte";

    let titel: String = "Titel";
</script>

<!--
@component
A view that displays any text (bookskripts, transkripts).
-->

<div class="my-1 rounded-md border border-black">
    <div class="m-1 px-2 py-1">
        {titel}
    </div>
    <ScrollArea class="h-[80px]" orientation="horizontal"> 
        <div class="px-5 py-3 border-black text-nowrap  rounded-md">
            Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet. Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore et dolore magna aliquyam erat, sed diam voluptua. At vero eos et accusam et justo duo dolores et ea rebum. Stet clita kasd gubergren, no sea takimata sanctus est Lorem ipsum dolor sit amet.
        </div>
    </ScrollArea>
</div>