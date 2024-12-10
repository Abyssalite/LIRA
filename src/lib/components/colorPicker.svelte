<script lang="ts">
    import Palette from "lucide-svelte/icons/palette";
    import * as Dialog from "$lib/components/ui/dialog";
    import { Label, Separator } from "bits-ui";
    import {
        audioExtra,
        audioMissing,
        audioWrong,
        audioErrors,
        audioSilence,
        updateColor
    } from "$lib/dataStore";
    import { fade } from "svelte/transition";
    import { flyAndScale } from "$lib/utils";
    import Button from "./ui/button/button.svelte";

    // Entfernt den Alpha-Wert aus einer Hex-Farbe
    function stripAlpha(color: string): string {
        return color.length === 9 ? color.slice(0, 7) : color; // Nur #RRGGBB zurückgeben
    }

    function handleColorChange(e: Event, status: string) {
        const target = e.target as HTMLInputElement;
        if (target) {
            updateColor(status, target.value);
        }
    }

    function reloadPage() {
        window.location.reload();
    }
</script>

<!-- Farbauswahl Dialog -->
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
                    Farben für Fehler auswählen
                </Dialog.Title>
                <Separator.Root class="-mx-5 mb-6 mt-5 block h-px bg-muted" />
                <div class="flex flex-col center gap-1 pb-11 pt-7">
                    <div class="relative w-full">
                        <Label.Root for="wrong" class="text-sm font-medium"
                            >Falsch in der Audiospur</Label.Root
                        >
                        <input
                            type="color"
                            class="inline-flex h-input w-full items-center rounded-card-sm"
                            id="wrong"
                            value={stripAlpha($audioWrong)}
                            on:change={(e) => handleColorChange(e, "audioWrong")}
                        />
                    </div>

                    <div class="relative w-full">
                        <Label.Root for="extra" class="text-sm font-medium"
                            >Extra in der Audiospur</Label.Root
                        >
                        <input
                            type="color"
                            class="inline-flex h-input w-full items-center rounded-card-sm"
                            id="extra"
                            value={stripAlpha($audioExtra)}
                            on:change={(e) => handleColorChange(e, "audioExtra")}
                        />
                    </div>

                    <div class="relative w-full">
                        <Label.Root for="missing" class="text-sm font-medium"
                            >Fehlend in der Audiospur</Label.Root
                        >
                        <input
                            type="color"
                            class="inline-flex h-input w-full items-center rounded-card-sm"
                            id="missing"
                            value={stripAlpha($audioMissing)}
                            on:change={(e) => handleColorChange(e, "audioMissing")}
                        />
                    </div>

                    <div class="relative w-full">
                        <Label.Root for="errors" class="text-sm font-medium"
                            >Fehler in der Audiospur</Label.Root
                        >
                        <input
                            type="color"
                            class="inline-flex h-input w-full items-center rounded-card-sm"
                            id="errors"
                            value={stripAlpha($audioErrors)}
                            on:change={(e) => handleColorChange(e, "audioErrors")}
                        />
                    </div>

                    <div class="relative w-full">
                        <Label.Root for="silence" class="text-sm font-medium"
                            >Stille in der Audiospur</Label.Root
                        >
                        <input
                            type="color"
                            class="inline-flex h-input w-full items-center rounded-card-sm"
                            id="silence"
                            value={stripAlpha($audioSilence)}
                            on:change={(e) => handleColorChange(e, "audioSilence")}
                        />
                    </div>

                    <div class="relative w-full">
                        <Label.Root for="missing" class="text-sm font-medium">Stille</Label.Root>
                        <input
                            type="color"
                            class="inline-flex h-input w-full items-center rounded-card-sm"
                            id="missing"
                            bind:value={$silence}
                            on:change={(e) => handleColorChange(e, "silence")}
                        />
                    </div>
                </div>
                <Dialog.Footer>
                    <Button type="submit" on:click={reloadPage}>Speichern</Button>
                </Dialog.Footer>
            </Dialog.Header>
        </Dialog.Content>
    </Dialog.Root>
</div>
