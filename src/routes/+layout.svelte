<script lang="ts">
    import LogoButton from "../lib/components/logoButton.svelte";
    import { ToastContainer, FlatToast } from 'svelte-toasts';
    /**button that opens the home page*/
</script>

<ToastContainer placement="top-center" let:data={data}>
    <FlatToast {data} /> 
</ToastContainer>
<LogoButton />

<div class=" w-[90%] mx-auto py-5">
    <slot />
</div>
