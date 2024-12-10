<script lang="ts">
    import BaseCard from "$lib/components/Cards/BaseCard.svelte";
    import { Plus } from "lucide-svelte";

    // Link for the card component
    export let link: string;
</script>

<BaseCard {link} rootClass="w-[330px] min-h-[330px]">
    <div slot="content" class="h-[230px] flex flex-col justify-center items-center text-center">
        <Plus class="w-24 h-24 mx-auto text-gray-400" />
        <p class="mt-2 text-gray-500">Neue Aufnahme</p>
    </div>
</BaseCard>
