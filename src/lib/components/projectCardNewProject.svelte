<script lang="ts">
    import * as Card from "$lib/components/ui/card/index.js";
</script>

<!-- Card für neues Projekt mit großem Pluszeichen -->
<a href="/project_create">
    <Card.Root
        class="w-[300px] h-[430px] flex items-center justify-center border-dashed border-2
        border-gray-300 hover:border-orange-500 hover:shadow-lg transition-all duration-300 
        ease-in-out"
    >
        <div class="text-center">
            <svg
                class="w-24 h-24 mx-auto text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 4v16m8-8H4"
                ></path>
            </svg>
            <p class="mt-2 text-gray-500">Neues Projekt</p>
        </div>
    </Card.Root>
</a>
