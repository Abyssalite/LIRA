<script lang="ts">
    import BaseCard from "$lib/components/Cards/BaseCard.svelte";
    import { Plus } from "lucide-svelte";

    export let link: string;

    </script>

    <BaseCard {link} rootClass="w-[300px] h-[200px]">
        <div slot="content" class="text-center">
            <Plus class="w-24 h-24 mx-auto text-gray-400" />
            <p class="mt-2 text-gray-500">Neuer Aufnahme</p>
        </div>
    </BaseCard>