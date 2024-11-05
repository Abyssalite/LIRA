<!-- Color Picker for errors-->

<script lang="ts">
    import Palette from "lucide-svelte/icons/palette";
    import * as Dialog from "$lib/components/ui/dialog";
    import { setupColors } from "@vitest/utils";
    import { audio_extra, audio_missing, audio_wrong, updateColor } from "$lib/dataStore";

    function handleColorChange(e: Event, status: string) {
        const target = e.target as HTMLInputElement;
        if (target) {
            updateColor(status, target.value);
            console.log("COLOR CHANGED");
        }
    }
</script>

<!-- Farbauswahl Dialog -->
<div class="flex items-center">
    <Dialog.Root>
        <Dialog.Trigger><Palette /></Dialog.Trigger>
        <Dialog.Content>
            <Dialog.Header>
                <Dialog.Title>Farbauswahl</Dialog.Title>
                <div>
                    <label for="wrong">Wrong in audio</label>
                    <input
                        type="color"
                        id="wrong"
                        bind:value={$audio_wrong}
                        on:change={(e) => handleColorChange(e, "audio_wrong")}
                    />
                </div>

                <div>
                    <label for="extra">Extra in audio</label>
                    <input
                        type="color"
                        id="extra"
                        bind:value={$audio_extra}
                        on:change={(e) => handleColorChange(e, "audio_extra")}
                    />
                </div>

                <div>
                    <label for="missing">Missing in audio</label>
                    <input
                        type="color"
                        id="missing"
                        bind:value={$audio_missing}
                        on:change={(e) => handleColorChange(e, "audio_missing")}
                    />
                </div>
            </Dialog.Header>
        </Dialog.Content>
    </Dialog.Root>
</div>
