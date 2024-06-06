<script lang="ts">
    import ChevronRight from "lucide-svelte/icons/chevron-right";
    import { Button } from "$lib/components/ui/button/index.js";
    import {Camera} from 'lucide-svelte';
    import type { ComponentType } from "svelte";
    import type {Icon} from 'lucide-svelte';
</script>

<div>
    <Button variant="outline" size="icon">
        <ChevronRight class="h-4 w-4" />
    </Button>
    <Camera color = '#ff3e98' />
</div>