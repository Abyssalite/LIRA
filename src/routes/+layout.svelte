<script lang="ts">
    import LogoButton from "../lib/components/logoButton.svelte";
    /**button that opens the home page*/
</script>

<LogoButton />

<div class=" w-[90%] mx-auto py-5">
    {process.env.NODE_ENV}
    {import.meta.env.MODE}
    <slot />
</div>
