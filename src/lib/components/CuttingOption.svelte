<!-- Color Picker for errors-->

<script lang="ts">
    import Palette from "lucide-svelte/icons/palette";
    import * as Dialog from "$lib/components/ui/dialog";
    import { Separator } from "bits-ui";
    import { fade } from "svelte/transition";
    import { flyAndScale } from "$lib/utils";
    import Button from "./ui/button/button.svelte";
</script>

<!-- Dialog -->
<div class="flex items-center">
    <Dialog.Root>
        <Dialog.Trigger><Palette /></Dialog.Trigger>
        <Dialog.Overlay
            transition={fade}
            transitionConfig={{ duration: 150 }}
            class="fixed inset-0 z-50 bg-black/10"
        />
        <Dialog.Content
            transition={flyAndScale}
            class="fixed left-[50%] top-[50%] z-50 w-full max-w-[94%] 
            translate-x-[-50%] translate-y-[-50%] rounded-card-lg border 
            bg-background p-5 shadow-popover outline-none sm:max-w-[490px] md:w-full"
        >
            <Dialog.Header>
                <Dialog.Title
                    class="flex w-full items-center justify-center text-lg 
                    font-semibold tracking-tight"
                >
                    Hier oder irgendwo anders Fehlerübersicht
                </Dialog.Title>
                <Separator.Root class="-mx-5 mb-6 mt-5 block h-px bg-muted" />
                
                <Dialog.Footer>
                    <Button type="submit">Speichern</Button>
                </Dialog.Footer>
            </Dialog.Header>
        </Dialog.Content>
    </Dialog.Root>
</div>
