<script lang="ts">
    import LogoButton from "../lib/components/logoButton.svelte";
    /**button that opens the home page*/
    import { SvelteToast } from "@zerodevx/svelte-toast";
</script>

<SvelteToast />
<LogoButton />

<div class=" w-[90%] mx-auto py-5">
    <slot />
</div>

<style>
    :root {
        --toastContainerTop: 3rem;
        --toastContainerRight: auto;
        --toastContainerBottom: auto;
        --toastContainerLeft: calc(50vw - 10rem);

        --toastWidth: 350px;
        --toastHeight: auto;

        --toastMsgPadding: 1rem;
    }
</style>
