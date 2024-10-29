<!-- Color Picker for errors-->

<script lang="ts">

    import Palette from "lucide-svelte/icons/palette";
    import * as Dialog from "$lib/components/ui/dialog";

</script>


<div class="flex items-center">
    <Dialog.Root>
        <Dialog.Trigger><Palette /></Dialog.Trigger>
        <Dialog.Content>
            <Dialog.Header>
                <Dialog.Title>Farbauswahl</Dialog.Title>
                <div>
                    <label for="head">Error 1</label>
                    <input type="color" id="head" name="head" value="#e66465" />
                </div>

                <div>
                    <label for="body">Error 2</label>
                    <input type="color" id="body" name="body" value="#f6b73c" />
                </div>

                <div>
                    <label for="body">Error 3</label>
                    <input type="color" id="body" name="body" value="#f6b73c" />
                </div>
            </Dialog.Header>
        </Dialog.Content>
    </Dialog.Root>
</div>