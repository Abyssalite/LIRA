<script lang="ts">
    import * as Card from "$lib/components/ui/shadcn-plugin/card/index.js";
    const { Root: CardRoot } = Card;

    // CSS class for the root element
    export let rootClass = "";

    // URL for the link in the card
    export let link = "";
</script>

<CardRoot
    class={`hover:border-orange-500 hover:shadow-lg transition-all duration-300 
    ease-in-out ${rootClass}`}
>
    <a href={link}>
        <Card.Header>
            <slot name="header" />
        </Card.Header>
        <Card.Content>
            <slot name="content" />
        </Card.Content>
    </a>
    <Card.Footer class="flex justify-end">
        <slot name="footer" />
    </Card.Footer>
</CardRoot>
