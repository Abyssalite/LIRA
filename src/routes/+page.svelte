<script lang="ts">
	import TextView from '$lib/components/TextView.svelte';

	function ScrollSync(id: string): void {
		let field1: HTMLElement = document.getElementById("left")!;
		let field2: HTMLElement = document.getElementById("right")!;
		if (id == "left") {
			field2.scrollTop = field1.scrollTop;
		} else {
			field2.scrollTop = field1.scrollTop;
		}
	}
</script>

<h1 class="text-xl">Wilkommen!!</h1>

<TextView titel="Manuskript" id="left" on:scroll={() => console.log("Test")}/>

<TextView titel="Transkript" id="right" on:scroll={() => ScrollSync("right")}/>