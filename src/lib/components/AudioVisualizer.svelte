<script lang="ts">
    import { onDestroy, onMount } from "svelte";
    import WaveSurfer from "wavesurfer.js";
    import RegionsPlugin from "wavesurfer.js/dist/plugins/regions.esm.js";
    import { io, Socket } from "socket.io-client";
    import { currentTime, duration, writeBack } from "$lib/audioStore";
    import debounce from "lodash/debounce";

    import Play from "lucide-svelte/icons/play";
    import Pause from "lucide-svelte/icons/pause";
    import FastForward from "lucide-svelte/icons/fast-forward";
    import Palette from "lucide-svelte/icons/palette";
    import { Rewind, Volume2 } from "lucide-svelte";
    import { SVELTE_URL, WEBSOCKET_URL } from "$lib/environment";
    import * as Dialog from "$lib/components/ui/dialog";

    export let projectName;
    export let sessionName;
    export let filePath;

    let wavesurfer: WaveSurfer;
    const proxyTarget = WEBSOCKET_URL;
    const socket: Socket = io(proxyTarget + "?filePath=" + filePath);
    // Ensure your server is running on this port

    let audioBufferList: ArrayBuffer[] = [];
    let formattedCurrentTime = "00:00:00";
    let formattedDuration = "00:00:00";
    let isPlaying = false;

    let inputHours = 0;
    let inputMinutes = 0;
    let inputSeconds = 0;
    let scroll = true;
    let minZoom = Math.round((window.innerWidth / 330) * 100) / 100;
    let maxZoom = Math.round((window.innerWidth / 11) * 100) / 100;
    let zoomValue = minZoom;

    /**
     * Initializes WaveSurfer and socket.io connection on mount. file from server>server.mjs
     */
    onMount(async (): Promise<void> => {
        wavesurfer = WaveSurfer.create({
            container: "#waveform",
            waveColor: "rgb(227, 125, 0)",
            progressColor: "rgb(186, 102, 0)",
            cursorColor: "rgb(169,166,166)",
            cursorWidth: 2,
            barWidth: 2,
            barGap: 1,
            barRadius: 2,
            barHeight: 2,
            minPxPerSec: minZoom,
            dragToSeek: true,
            height: 200,
            autoScroll: true,
            autoCenter: true
        });

        interface WordData {
            word: string;
            status: string;
            similarity?: number;
            comparedTo?: string;
            start?: number;
            end?: number;
        }

        // State variables
        let filteredWords: WordData[] = [];

        /**
         * Lifecycle method that runs when the component is mounted.
         */
        try {
            // Fetch word data from a JSON file
            const url = SVELTE_URL + "/api/v1/fileManager/getJSON";
            const projektName = `${projectName}`;
            const aufnahmeTag = `${sessionName}`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ aufnahmeTag, projektName })
            });
            if (!response.ok) {
                throw new Error("Network response was not ok");
            }
            const data: WordData[] = await response.json();

            // Filter words for the transcript
            filteredWords = data.filter(
                (item: WordData) =>
                    item.status === "ok" ||
                    item.status === "extra in audio" ||
                    item.status === "wrong in audio"
            );
        } catch (error) {
            console.error("Error loading JSON file:", error);
        }

        // Initialize the Regions plugin
        const wsRegions = wavesurfer.registerPlugin(RegionsPlugin.create());

        let regionsDrawn = false;

        // Subscribe to writeBack to check if heatmap is seeking.
        writeBack.subscribe(
            debounce((write: boolean) => {
                if (write) {
                    wavesurfer.seekTo($currentTime / wavesurfer.getDuration());
                    updateCurrentTime();
                    writeBack.set(false);
                }
            }, 1)
        );

        // Set regionsDrawn to true after drawing the regions

        wavesurfer.on("play", () => {
            if (!regionsDrawn) {
                // Filter words for the regions
                const wordsWithRegions = filteredWords.filter(
                    (word: WordData) =>
                        word.status === "wrong in audio" ||
                        word.status === "extra in audio" ||
                        word.status === "missing in audio"
                );
                // Create regions for each word
                wordsWithRegions.forEach((word: WordData) => {
                    wsRegions.addRegion({
                        start: word.start ?? 0,
                        end: word.end,
                        drag: false,
                        resize: false,
                        color: getColorByStatus(word.status)
                    });
                });
                // Set regionsDrawn to true after drawing the regions
                regionsDrawn = true;
            }
        });

        // Update current time during audio playback
        wavesurfer.on("audioprocess", () => {
            if (!$writeBack) updateCurrentTime();
        });

        wavesurfer.on("seeking", () => {
            updateCurrentTime();
        });

        // Set duration when audio is ready
        wavesurfer.on("ready", () => {
            const waveduration = wavesurfer.getDuration();
            duration.set(waveduration);
            formattedDuration = formatTime(waveduration);
        });

        // Handle play/pause state
        wavesurfer.on("play", () => {
            isPlaying = true;
        });
        wavesurfer.on("pause", () => {
            isPlaying = false;
        });

        // Handle socket connection events
        socket.on("connect", () => {
            // console.log("Connected to server");
            void socket.emit("request-audio");
        });

        socket.on("disconnect", () => {
            // console.log("Disconnected from server");
        });

        // Handle receiving audio chunks
        socket.on("audio-chunk", (chunk: ArrayBuffer) => {
            // console.log("Received audio chunk:", chunk);
            audioBufferList.push(chunk);
            const audioBlob: Blob = new Blob(audioBufferList, {
                type: "audio/webm"
            });

            wavesurfer.empty();
            void wavesurfer.loadBlob(audioBlob); // Load the Blob data
        });

        socket.on("audio-end", () => {
            // console.log("Finished receiving audio");
        });

        // Volume Slider
        const volumeInput = document.querySelector<HTMLInputElement>("#volume");

        const onChangeVolume = (e: Event) => {
            if (e.target instanceof HTMLInputElement) {
                wavesurfer.setVolume(Number(e.target.value));
                console.log(e.target.value);
            }
        };

        volumeInput?.addEventListener("input", onChangeVolume);
        volumeInput?.addEventListener("change", onChangeVolume);
        limitLength();
        window.addEventListener("resize", limitLength);
    });

    onDestroy(() => {
        window.removeEventListener("resize", limitLength);
    });

    /**
     * Limit the length of WaveSurfer max "5" minutes and min "10 seconds".
     */
    function limitLength() {
        if (wavesurfer.getDuration()) {
            if (wavesurfer.getDuration() > 300) {
                minZoom = Math.round((window.innerWidth / 330) * 100) / 100;
            }
            maxZoom = Math.round((window.innerWidth / 11) * 100) / 100;
        }
        zoomValue = minZoom;
        wavesurfer.setOptions({
            minPxPerSec: minZoom
        });
    }

    /**
     * Returns the color for a region based on its status.
     * @param status - The status of the word.
     * @returns The color string.
     */
    function getColorByStatus(status: string): string {
        switch (status) {
            case "wrong in audio":
                return "rgba(161, 7, 2, 0.5)";
            case "extra in audio":
                return "rgba(0, 148, 198, 0.5)";
            case "silence":
                return "rgba(86, 56, 93, 0.5)";
            default:
                return "";
        }
    }

    /**
     * Toggles autocenter and autoscroll of WaveSurfer.
     */

    function toggleCenter(): void {
        void wavesurfer.setOptions({
            autoCenter: scroll,
            autoScroll: scroll
        });
    }

    /**
     * Toggles play and pause state of WaveSurfer.
     */

    function togglePlay(): void {
        void wavesurfer.playPause();
    }

    /**
     * Zooms the waveform based on the input range value.
     * @param event - The input event from the zoom range slider.
     */

    function zoom(): void {
        wavesurfer.zoom(zoomValue);
    }
    /**
     * Handles keyboard events for seeking.
     * @param event - The keyboard event.
     */
    function handleKey(event: KeyboardEvent): void {
        if (event.key === "Enter" || event.key === " ") {
            const target: HTMLElement | null = event.target as HTMLElement;
            if (target) {
                const progress: number = target.clientWidth / 2;
                wavesurfer.seekTo(progress);
                updateCurrentTime();
            }
        }
    }
    /**
     * Seeks backward 5 seconds.
     */
    function backward5s(): void {
        const current = wavesurfer.getCurrentTime();
        const waveduration = wavesurfer.getDuration();
        const newTime = Math.max(0, current - 5);
        wavesurfer.seekTo(newTime / waveduration);
        updateCurrentTime();
    }
    /**
     * Seeks forward 5 seconds.
     */
    function forward5s(): void {
        const current = wavesurfer.getCurrentTime();
        const waveduration = wavesurfer.getDuration();
        const newTime = Math.min(waveduration, current + 5);
        wavesurfer.seekTo(newTime / waveduration);

        updateCurrentTime();
    }
    /**
     * Updates the current time and formatted current time.
     */
    function updateCurrentTime(): void {
        const waveduration = wavesurfer.getCurrentTime();
        currentTime.set(waveduration);
        formattedCurrentTime = formatTime(waveduration);
    }
    /**
     * Formats time in seconds to HH:MM:SS format.
     * @param time - Time in seconds.
     * @returns Formatted time string.
     */
    function formatTime(time: number): string {
        const hours: number = Math.floor(time / 3600);
        const minutes: number = Math.floor((time % 3600) / 60);
        const seconds: number = Math.floor(time % 60);
        const paddedHours = hours.toString().padStart(2, "0");
        const paddedMinutes = minutes.toString().padStart(2, "0");
        const paddedSeconds = seconds.toString().padStart(2, "0");

        return `${paddedHours}:${paddedMinutes}:${paddedSeconds}`;
    }

    function playFromTimestamp(inputHours: number, inputMinutes: number, inputSeconds: number) {
        const totalSeconds = inputHours * 3600 + inputMinutes * 60 + inputSeconds;
        const waveduration = wavesurfer.getDuration();
        currentTime.set(totalSeconds);
        wavesurfer.seekTo(totalSeconds / waveduration);
        updateCurrentTime();
    }
</script>

<!--
@component
WaveSurfer Component
This component initializes WaveSurfer and manages audio streaming via socket.io.
Provides controls for playing, pausing, seeking, and zooming the audio waveform.
Streamed audio chunks are coming from server.js via socket.io. The waveform is 
displayed using the WaveSurfer library. The audio is streamed in chunks and 
played back in real-time. The user can play, pause, seek, and zoom the waveform. 
The current time and duration are displayed in HH:MM:SS format. 
The waveform is displayed in a canvas element. The user can click on the waveform to seek
to a specific position. The user can also use the keyboard to seek to the center of the waveform.
-->

<div id="waveform" role="button" tabindex="0" on:keydown={handleKey}></div>

<div class="controls">
    <span></span>

    <div class="flex items-center space-x-4 mt-4 w-full">
        <label>
            Zoom: <input
                type="range"
                min={minZoom}
                max={maxZoom}
                bind:value={zoomValue}
                on:input={zoom}
                step="0.5"
            />
        </label>

        <label
            ><input type="checkbox" bind:checked={scroll} on:change={toggleCenter} />
            Auto center</label
        >

        <div class="flex justify-between">
            <button id="backward" on:click={backward5s} class="rounded-full"
                ><Rewind color="#fdfdfd" /></button
            >
            <button id="play" on:click={togglePlay} class="rounded-full">
                {#if isPlaying}
                    <Pause color="#fdfdfd" />
                {:else}
                    <Play color="#fdfdfd" />
                {/if}
            </button>
            <button id="forward" on:click={forward5s} class="rounded-full"
                ><FastForward color="#fdfdfd" /></button
            >
        </div>

        <div class="flex items-center">
            <Volume2 color="#a9a6a6" />
            <input id="volume" type="range" min="0" max="2" value="1" step="0.1" />
        </div>

        <div class="flex items-center">
            <input type="number" bind:value={inputHours} min="0" placeholder="h" class="w-10" />
            <span>:</span>
            <input type="number" bind:value={inputMinutes} min="0" placeholder="min" class="w-10" />
            <span>:</span>
            <input type="number" bind:value={inputSeconds} min="0" placeholder="sec" class="w-10" />
            <button
                on:click={() => playFromTimestamp(inputHours, inputMinutes, inputSeconds)}
                class="rounded-full text-white"
            >
                Play from Timestamp</button
            >
        </div>

        <!-- Color Picker for errors-->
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
    </div>
</div>

<div style="margin: 1em 0 2em;" class="timestamp">
    <span>{formattedCurrentTime} / {formattedDuration}</span>
</div>

<style>
    #waveform {
        width: 100%;
        height: 180px;
        cursor: pointer;
    }

    .controls {
        margin-top: 10px;
    }

    .timestamp {
        font-size: 14px;
        color: #333;
    }

    button {
        padding: 0.5em 1em;
        margin-right: 1em;
        font-size: 16px;
        background-color: rgb(169, 166, 166);
    }

    span {
        display: inline-block;
        white-space: nowrap;
        padding: 0.2rem;
    }
</style>
