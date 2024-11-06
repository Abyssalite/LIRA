<script lang="ts">
    import * as Card from "$lib/components/ui/shadcn-plugin/card/index.js";
    import { Plus } from "lucide-svelte";
</script>

<!-- Card für neues Projekt mit Lucide-Plus-Icon -->
<a href="/project_create">
    <Card.Root
        class="w-[300px] h-[430px] flex items-center justify-center border-dashed border-2
        border-gray-300 hover:border-orange-500 hover:shadow-lg transition-all duration-300 
        ease-in-out"
    >
        <div class="text-center">
            <Plus class="w-24 h-24 mx-auto text-gray-400" />
            <p class="mt-2 text-gray-500">Neues Projekt</p>
        </div>
    </Card.Root>
</a>