<script lang="ts">
    import * as Card from "$lib/components/ui/shadcn-plugin/card/index.js";
</script>

<Card.Root
    class="w-[300px] h-[430px] hover:border-orange-500 
    hover:shadow-lg transition-all duration-300 ease-in-out"
>
    <Card.Header>
        <slot name="header"/>
    </Card.Header>
    <Card.Content>
        <slot name="content"/>
    </Card.Content>
    <Card.Footer class="flex justify-end">
        <slot name="footer"/>
    </Card.Footer>
</Card.Root>
