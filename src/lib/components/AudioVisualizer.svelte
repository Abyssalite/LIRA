<script lang="ts">
    import { onMount } from "svelte";
    import WaveSurfer from "wavesurfer.js";
    import RegionsPlugin from "wavesurfer.js/dist/plugins/regions.esm.js";
    import { io, Socket } from "socket.io-client";
    import { currentTime, duration, writeBack } from "$lib/audioStore";
    import { getColor, filteredWords, currentWord } from "$lib/dataStore";
    import { audioErrors, audioErrorsData } from "$lib/dataStore";
    import { isHover, modalPosition, wordObj, isDelete } from "$lib/errorHoverStore";
    import type { position, WordData } from "$lib/components/HoverErrorMarkers/types";
    import { get } from "svelte/store";
    import Play from "lucide-svelte/icons/play";
    import Pause from "lucide-svelte/icons/pause";
    import FastForward from "lucide-svelte/icons/fast-forward";
    import { Rewind, Volume2 } from "lucide-svelte";
    import { WEBSOCKET_URL } from "$lib/environment";
    import ColorPicker from "./colorPicker.svelte";
    export let filePath;

    let wavesurfer: WaveSurfer;
    let wsRegions: RegionsPlugin;
    const socket: Socket = io(WEBSOCKET_URL + "?filePath=" + filePath);

    let audioBufferList: ArrayBuffer[] = [];
    let formattedCurrentTime = "00:00:00";
    let formattedDuration = "00:00:00";
    let isPlaying = false;

    let inputHours = 0;
    let inputMinutes = 0;
    let inputSeconds = 0;
    let scroll = true;
    let minZoom = window.innerWidth / 330;
    let maxZoom = window.innerWidth / 11;
    let zoomValue = minZoom;
    let volumeValue = 1;
    let zoomFactor = 1;
    let mouseLocation: position = { x: 0, y: 0 };
    /**
     * Variable mistakeStatuses contains the possible mistake statuses.
     * Makes it easy to change via settings
     *
     */
    const mistakeStatuses = ["wrong in audio", "extra in audio", "missing in audio"];
    const audioErrorData: { startTime: number; endTime: number; value: number }[] =
        get(audioErrorsData);

    onMount(async () => {
        wavesurfer = WaveSurfer.create({
            container: "#waveform",
            waveColor: "rgb(227, 125, 0)",
            progressColor: "rgb(186, 102, 0)",
            cursorColor: "rgb(169,166,166)",
            cursorWidth: 2,
            barWidth: 2,
            barGap: 1,
            barRadius: 2,
            minPxPerSec: minZoom,
            dragToSeek: true,
            height: 200,
            autoScroll: true,
            autoCenter: true
        });

        wordObj.set($filteredWords[0]);
        currentWord.set($filteredWords[0]?.ID || "");

        const audioErrorData = get(audioErrorsData);
        // Regionen zeichnen
        drawRegion(audioErrorData);

        // Audio process events
        wavesurfer.on("audioprocess", () => {
            if (!$writeBack) updateCurrentTime();
        });
        wavesurfer.on("seeking", updateCurrentTime);
        wavesurfer.on("ready", () => {
            const waveduration = wavesurfer.getDuration();
            duration.set(waveduration);
            formattedDuration = formatTime(waveduration);
        });
        wavesurfer.on("play", () => (isPlaying = true));
        wavesurfer.on("pause", () => (isPlaying = false));

        // Socket-Verbindung und Audio-Chunk-Handling
        socket.on("connect", () => socket.emit("request-audio"));
        socket.on("audio-chunk", (chunk: ArrayBuffer) => {
            audioBufferList.push(chunk);
            const audioBlob = new Blob(audioBufferList, { type: "audio/webm" });
            wavesurfer.empty();
            void wavesurfer.loadBlob(audioBlob);
        });

        wsRegions.on("region-in", (region) => {
            currentWord.set(region.id);
        });

        // Event-Listener
        writeBack.subscribe((isEdit) => {
            setTimeout(() => {
                if (isEdit) {
                    wavesurfer.seekTo($currentTime / wavesurfer.getDuration());
                    updateCurrentTime();
                    writeBack.set(false);
                }
            }, 2);
        });

        window.addEventListener("resize", limitLength);
        window.addEventListener("mousemove", setLocation, false);

        // Zeichne Fehlerregionen mit der Farbe
        audioErrorsData.subscribe((errors) => {
            errors.forEach((error, index) => {
                wsRegions.addRegion({
                    id: `audioError-${index}`,
                    start: error.startTime / 1000,
                    end: error.endTime / 1000,
                    drag: false,
                    resize: false,
                    color: get(audioErrors) // Hole die Farbe aus dem Farb-Store
                });
            });
        });
    });

    function drawRegion(audioErrorData: { startTime: number; endTime: number; value: number }[]) {
        wsRegions = wavesurfer.registerPlugin(RegionsPlugin.create());
        let regionsDrawn = false;

        wavesurfer.on("play", () => {
            if (!regionsDrawn) {
                // Regionen für Wörter
                $filteredWords.forEach((word) => {
                    const region = wsRegions.addRegion({
                        id: String(word.ID),
                        start: word.start ?? 0,
                        end: word.end,
                        drag: false,
                        resize: false,
                        color: getColor(word.status, "wave")
                    });
                    if (word.status !== "ok") {
                        region.on("over", () => {
                            region.element.style.border = "2px solid green";
                            const tmp = mouseLocation;
                            setTimeout(() => {
                                if (mouseLocation.x >= tmp.x - 60 && mouseLocation.x <= tmp.x + 60)
                                    regionIn(region.id, word);
                            }, 200);
                        });
                        region.on("leave", () => {
                            region.element.style.border = "none";
                        });
                    }
                });

                audioErrorData.forEach(
                    (
                        error: { startTime: number; endTime: number; value: number },
                        index: number
                    ) => {
                        wsRegions.addRegion({
                            id: `audioError-${index}`,
                            start: error.startTime / 1000, // Umrechnen in Sekunden
                            end: error.endTime / 1000,
                            drag: false,
                            resize: false,
                            color: getColor("audioErrors", "wave")
                        });
                    }
                );

                regionsDrawn = true;
            }
        });
    }

    function removeRegion(ID: string) {
        const item = wsRegions.getRegions().findIndex((obj: { id: string }) => obj.id === ID);
        if (item) {
            wsRegions.getRegions()[item].remove();
        }
        isDelete.set(false);
    }

    $: if ($isDelete) {
        if (wsRegions) removeRegion(String($wordObj.ID));
    }

    function setLocation(event: { pageX: number; pageY: number }) {
        mouseLocation = { x: event.pageX, y: event.pageY };
    }

    function regionIn(region: string, word: WordData) {
        isHover.set(true);
        modalPosition.set(mouseLocation);
        wordObj.set(word);
    }

    /**
     * Limit the length of WaveSurfer max "5" minutes and min "10 seconds".
     */
    function limitLength() {
        if (wavesurfer.getDuration()) {
            zoomFactor = zoomValue / minZoom;
            minZoom = window.innerWidth / 330;
            maxZoom = window.innerWidth / 11;
            zoomValue = minZoom * zoomFactor;

            //Make sure the zoom stay within limits
            zoomValue = Math.max(minZoom, Math.min(zoomValue, maxZoom));
            wavesurfer.setOptions({ minPxPerSec: zoomValue });
        }
    }

    /**
     * Toggles autocenter and autoscroll of WaveSurfer.
     */
    function toggleCenter() {
        wavesurfer.setOptions({ autoCenter: scroll, autoScroll: scroll });
    }

    /**
     * Toggles play and pause state of WaveSurfer.
     */
    function togglePlay() {
        void wavesurfer.playPause();
    }
    /**
     * Zooms the waveform based on the input range value.
     */
    function zoom() {
        wavesurfer.zoom(zoomValue);
    }

    /**
     * Change the waveform's volume based on the input range value.
     */
    function volume() {
        wavesurfer.setVolume(volumeValue);
    }

    /**
     * Handles keyboard events for seeking.
     * @param event - The keyboard event.
     */
    function handleKey(event: KeyboardEvent) {
        if (event.key === "Enter" || event.key === " ") {
            const target = event.target as HTMLElement;
            if (target) {
                const progress = target.clientWidth / 2;
                wavesurfer.seekTo(progress);
                updateCurrentTime();
            }
        }
    }
    /**
     * Seeks backward 5 seconds.
     */
    function backward5s() {
        const current = wavesurfer.getCurrentTime();
        const waveduration = wavesurfer.getDuration();
        wavesurfer.seekTo(Math.max(0, current - 5) / waveduration);
        updateCurrentTime();
    }

    /**
     * Seeks forward 5 seconds.
     */
    function forward5s() {
        const current = wavesurfer.getCurrentTime();
        const waveduration = wavesurfer.getDuration();
        wavesurfer.seekTo(Math.min(waveduration, current + 5) / waveduration);
        updateCurrentTime();
    }

    /**
     * Jumps to the next mistake word in the audio and updates the text view.
     */
    function nextMistake() {
        // Check if words are loaded
        if ($filteredWords.length === 0) {
            console.warn("Keine Wörter verfügbar. Laden die Daten noch?");
            return;
        }

        const current = wavesurfer.getCurrentTime();

        // Finds the next mistake
        const nextWord = $filteredWords.find(
            (word) => mistakeStatuses.includes(word.status) && (word.start ?? 0) > current
        );

        if (nextWord) {
            const startRatio = (nextWord.start ?? 0) / wavesurfer.getDuration();

            // Jumps to next mistake
            wavesurfer.seekTo(startRatio);

            // Set current time
            currentTime.set(nextWord.start ?? 0);
            updateCurrentTime();
        } else {
            console.log("Kein weiteres Fehlerwort gefunden nach der aktuellen Zeit.");
            // Change to alert later
        }
    }

    /**
     * Jumps to the earlier mistake word in the audio and updates the text view.
     */
    function lastMistake() {
        // Check if words are loaded
        if ($filteredWords.length === 0) {
            console.warn("Keine Wörter verfügbar. Laden die Daten noch?");
            return;
        }

        const current = wavesurfer.getCurrentTime();

        // Find the last mistake before the current time
        const lastWord = $filteredWords
            .filter((word) => mistakeStatuses.includes(word.status) && (word.start ?? 0) < current)
            .reduce<WordData | null>((prev, currentWord) => {
                if (!prev || (currentWord.start ?? 0) > (prev.start ?? 0)) {
                    return currentWord;
                }
                return prev;
            }, null);

        if (lastWord) {
            const startRatio = (lastWord.start ?? 0) / wavesurfer.getDuration();

            // Jump to the last mistake
            wavesurfer.seekTo(startRatio);

            // Update the current time
            currentTime.set(lastWord.start ?? 0);
            updateCurrentTime();
        } else {
            console.log("Kein vorheriges Fehlerwort gefunden.");
            // Change to alert
        }
    }

    /**
     * Updates the current time and formatted current time.
     */
    function updateCurrentTime() {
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
        const hours = Math.floor(time / 3600)
            .toString()
            .padStart(2, "0");
        const minutes = Math.floor((time % 3600) / 60)
            .toString()
            .padStart(2, "0");
        const seconds = Math.floor(time % 60)
            .toString()
            .padStart(2, "0");
        return `${hours}:${minutes}:${seconds}`;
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
    <div class="flex items-center space-x-4 mt-4 w-full">
        <label>
            Zoom:<input
                type="range"
                min={minZoom}
                max={maxZoom}
                bind:value={zoomValue}
                on:input={zoom}
                step="0.5"
                style="margin-left: 5px;"
            />
        </label>

        <label>
            <input
                type="checkbox"
                bind:checked={scroll}
                on:change={toggleCenter}
                style="margin-right: 5px;"
            />Zentrieren
        </label>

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
            <button on:click={lastMistake} class="rounded-full text-white">
                Vorheriger Fehler</button
            >
            <button on:click={nextMistake} class="rounded-full text-white">Nächster Fehler</button>
        </div>

        <div class="flex items-center">
            <Volume2 color="#a9a6a6" style="margin: 0 5px 0 10px;" />
            <input
                id="volume"
                type="range"
                min="0"
                max="1"
                bind:value={volumeValue}
                on:input={volume}
                step="0.05"
            />
        </div>

        <div class="flex items-center">
            <input type="number" bind:value={inputHours} min="0" placeholder="h" class="w-10" />
            <span>:</span>
            <input type="number" bind:value={inputMinutes} min="0" placeholder="min" class="w-10" />
            <span>:</span>
            <input type="number" bind:value={inputSeconds} min="0" placeholder="sec" class="w-10" />
            <button
                on:click={() => playFromTimestamp(inputHours, inputMinutes, inputSeconds)}
                class="rounded-full text-white">Von Zeitstempel abspielen</button
            >
        </div>

        <ColorPicker></ColorPicker>
    </div>
</div>

<div class="timestamp">
    <span>{formattedCurrentTime} / {formattedDuration}</span>
</div>

<style>
    #waveform {
        width: 100%;
        height: 180px;
        cursor: pointer;
    }

    .controls {
        overflow: hidden;
        margin-top: 40px;
        padding-bottom: 5px;
    }

    .timestamp {
        font-size: 14px;
        color: #333;
    }

    button {
        padding: 0.5em 1em;
        margin-left: 1em;
        font-size: 16px;
        background-color: rgb(169, 166, 166);
    }

    span {
        display: inline-block;
        white-space: nowrap;
        padding: 0.2rem;
    }
</style>
