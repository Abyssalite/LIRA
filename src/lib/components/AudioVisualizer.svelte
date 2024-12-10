<script lang="ts">
    import { onMount } from "svelte";
    import { onDestroy } from "svelte";
    import { setProgressToast, showInfoToast, showProgressToast } from "$lib/toasts";
    import _ from "lodash";
    import type {
        PeaksInitCallback,
        PeaksOptions,
        JsonWaveformData,
        PeaksInstance,
        SegmentOptions
    } from "peaks.js";
    import {
        currentWord,
        fWord,
        getColor,
        isReady,
        loadWordData,
        type WordData
    } from "$lib/dataStore";
    import { duration } from "$lib/audioStore";
    import { isHover, modalPosition, wordObj, isDelete } from "$lib/errorHoverStore";
    import type { position } from "$lib/components/HoverErrorMarkers/types";

    import FastForward from "lucide-svelte/icons/fast-forward";
    import { Rewind, Volume2, Play, Pause } from "lucide-svelte";
    import { WEBSOCKET_URL } from "$lib/environment";
    import ColorPicker from "./colorPicker.svelte";
    export let filePath;

    let wavesurfer: WaveSurfer;
    let wsRegions: RegionsPlugin;
    let audioBufferList: ArrayBuffer[] = [];
    let wave: HTMLDivElement;
    const socket: Socket = io(WEBSOCKET_URL + "?filePath=" + filePath);

    let formattedCurrentTime = "00:00:00";
    let formattedDuration = "00:00:00";
    let isPlaying = false;
    let regionsDrawn = false;

    $: if ($fWord || $duration || $isDelete) {
        if (($fWord && $isReady) || ($duration && $isReady))
            drawHeatmap(Array.from($fWord.values()));
        if ($isDelete && peaksInstance) void removeRegion($wordObj.ID);
    }

    onMount(() => {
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
        currentWord.set($filteredWords[0].ID);
        wsRegions = wavesurfer.registerPlugin(RegionsPlugin.create());

        // Audio process events
        wavesurfer.on("ready", () => {
            const waveduration = wavesurfer.getDuration();
            duration.set(waveduration);
            formattedDuration = formatTime(waveduration);
        });
        wavesurfer.on("play", () => {
            isPlaying = true;
            drawRegion(wsRegions);
        });
        wavesurfer.on("pause", () => (isPlaying = false));
        wavesurfer.on("audioprocess", () => {
            if (!$writeBack) updateCurrentTime();
        });
        wavesurfer.on("seeking", updateCurrentTime);

        // Socket connection and audio chunk handling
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

        await loadWordData(filePath)
            .then(() => {
                currentWord.set($fWord.keys().next().value ?? "");
            })
            .catch((error) => {
                console.error("Problem with fetching word " + error);
            });

        await fetchJson()
            .then(() => {
                worker.postMessage({
                    action: "prepareSegments",
                    data: { wordDatas: $fWord }
                });
            })
            .catch((error) => {
                console.error("Problem with fetching json " + error);
            });

        const toastID = showProgressToast("audio data");
        worker.onmessage = (event) => {
            const { action, data } = event.data;
            if (action === "segmentsPrepared" && isReady) {
                initPeaks(data);
                isReady.set(true);
            }
            if (action === "audioPrepared" && isReady && audioElement) {
                audioElement.src = data;
            }
            if (action === "updateToast") {
                setProgressToast(toastID, data);
            }
            if (action === "foundMistake" && audioElement) {
                currentWord.set(data.ID);
                audioElement.currentTime = data.start;
            }
            if (action === "noMistake") {
                showInfoToast("Can't find mistake");
            }
        };

        if (audioElement) {
            audioElement.oncanplaythrough = function () {
                duration.set(audioElement?.duration ?? 0);
            };
            resizeObserver.observe(zoomviewContainer);
            audioElement.addEventListener("timeupdate", () => {
                currentTime = audioElement?.currentTime ?? 0;
            });
        }
    });

    onDestroy(() => {
        worker.terminate();
        peaksInstance.destroy();
        audioElement!.src = "";
        audioElement = null;
        duration.set(0);
        isHover.set(false);
        isReady.set(false);
    });

    const regionHover = _.debounce((word: WordData | undefined, mousePosition: MousePosition) => {
        if (word && word.status !== "ok") {
            isHover.set(true);
            modalPosition.set(mousePosition);
            wordObj.set(word);
        }
    }, 200);

    const resizeObserver = new ResizeObserver(() => {
        if (peaksInstance) {
            const zoomview = peaksInstance.views.getView("zoomview");
            const overview = peaksInstance.views.getView("overview");

            if (zoomview && overview) {
                zoomview.fitToContainer();
                overview.fitToContainer();
                drawHeatmap(Array.from($fWord.values()));
            }
        }
    });

    const findMistake = (forward: boolean) => {
        if (forward && audioElement)
            worker.postMessage({
                action: "findMistake",
                data: {
                    wordDatas: $fWord,
                    currentWord: audioElement.currentTime,
                    forward: forward
                }
            });
        else if (audioElement)
            worker.postMessage({
                action: "findMistake",
                data: {
                    wordDatas: $fWord,
                    currentWord: audioElement.currentTime,
                    forward: forward
                }
                return prev;
            }, null);

        if (lastWord) {
            const startRatio = (lastWord.start ?? 0) / wavesurfer.getDuration();

            // Jump to the last mistake
            wavesurfer.seekTo(startRatio);

            // Update the current time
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

    function playFromTimestamp(hours: number, minutes: number, seconds: number) {
        const totalSeconds = hours * 3600 + minutes * 60 + seconds;
        if (audioElement && totalSeconds <= $duration) {
            audioElement.currentTime = totalSeconds;
            void audioElement.play();
        }
    }

    function skipTime(offset: number) {
        if (audioElement) {
            const setTime = _.clamp(0, audioElement.currentTime + offset, $duration);
            audioElement.currentTime = setTime;
        }
    }

    function togglePlay() {
        if (audioElement) {
            if (audioElement.paused) {
                void audioElement.play();
                isPlaying = true;
            } else {
                audioElement.pause();
                isPlaying = false;
            }
        }
    }

    function removeRegion(ID: string) {
        fWord.update((map) => {
            const updatedMap = new Map(map);
            updatedMap.delete(ID);
            return updatedMap;
        });
        peaksInstance.segments.removeById(ID);
        select(`#rect-${ID}`).remove();
        isDelete.set(false);
    }

    // Initialize Peaks.js
    // Require bbc/audiowaveform to process the Waveform
    function initPeaks(data: SegmentOptions[]) {
        const options = {
            zoomview: {
                container: zoomviewContainer
            },
            overview: {
                container: overviewContainer,
                enableSegments: false
            },
            waveformColor: "rgba(227, 125, 0,1)",
            playheadColor: "rgba(169,166,166, 1)",

            mediaElement: audioElement!,
            waveformData: {
                json: responseData
            },
            segmentOptions: {
                markers: false,
                overlay: true,
                editable: false,
                overlayOpacity: 1,
                overlayBorderWidth: 1,
                overlayCornerRadius: 5
            },

            axisLabelColor: "#000c",
            enablePoints: false,
            emitCueEvents: true,
            keyboard: false,
            logger: console.warn
        };

        Peaks.init(options, function (error, peaks) {
            if (error) {
                console.error("Failed to initialize Peaks instance: " + error.message);
                return;
            }
            if (peaks) {
                // Do something when the waveform is displayed and ready

                peaks.on("peaks.ready", () => {
                    peaks.views
                        .getView("zoomview")
                        ?.setWheelMode("scroll", { captureVerticalScroll: true });
                    //increase the Amplitude of the wave by 50%
                    peaks.views.getView("zoomview")?.setAmplitudeScale(1.5);

                    peaksInstance = peaks;
                    peaks.segments.add(data);
                });
                peaks.on("overview.contextmenu", function (event) {
                    event.evt.preventDefault();
                });
                peaks.on("zoomview.contextmenu", function (event) {
                    event.evt.preventDefault();
                });

                peaks.on("segments.mouseenter", function (event) {
                    const mousePosition = { x: event.evt.pageX, y: event.evt.pageY };
                    regionHover($fWord.get(event.segment.id ?? ""), mousePosition);
                });

                peaks.on("segments.enter", function (event) {
                    currentWord.set(event.segment.id ?? "");
                });
            }
        });
    }

    //New home for heatmap
    function drawHeatmap(data: WordData[]) {
        const containerWidth = overviewContainer.clientWidth;
        const height = 45;
        const barHeight = 45;
        const xScale = scaleLinear().domain([0, $duration]).range([0, containerWidth]);

        const svg = select(svgElement).attr("width", containerWidth).attr("height", height);
        svg.selectAll("*").remove();

        // Draw rectangles representing word data
        svg.selectAll("rect")
            .data(data)
            .enter()
            .append("rect")
            .attr("id", (d: WordData) => `rect-${d.ID}`)
            .attr("x", (d: WordData) => xScale(d.start ?? 0))
            .attr("y", 30)
            .attr("width", (d: WordData) => xScale((d.end ?? 0) - (d.start ?? 0)))
            .attr("height", barHeight - 30)
            .attr("fill", (d: WordData) => getColor(d.status, "heatmap"));
    }

    /**
     * Keyboard shortcuts for specific functions.s
     */
    document.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") {
            forward5s();
        }
        if (event.key === "ArrowLeft") {
            backward5s();
        }
        if (event.key === "n") {
            nextMistake();
        }
        if (event.key === "v") {
            lastMistake();
        }
        if (event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            togglePlay();
        }
    });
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

    {#if !$isReady}
        <div class="loader-container">
            <div class="progress-section">Daten laden....</div>
            <div class="loader"></div>
        </div>

                <div class="flex justify-between items-center">
                    <button on:click={() => skipTime(-5)} class="rounded-full mx-1"
                        ><Rewind color="#fdfdfd" /></button
                    >
                    <button id="play" on:click={togglePlay} class="rounded-full mx-1">
                        {#if isPlaying}
                            <Pause color="#fdfdfd" />
                        {:else}
                            <Play color="#fdfdfd" />
                        {/if}
                    </button>
                    <button id="forward" on:click={() => skipTime(5)} class="rounded-full mx-1"
                        ><FastForward color="#fdfdfd" /></button
                    >
                </div>
                <div class="flex justify-between items-center">
                    <button
                        on:click={() => {
                            findMistake(false);
                        }}
                        class="rounded-full text-white mx-2"
                    >
                        Vorheriger Fehler</button
                    >
                    <button
                        on:click={() => {
                            findMistake(true);
                        }}
                        class="rounded-full text-white mx-2"
                    >
                        Nächster Fehler</button
                    >
                </div>
                <ColorPicker></ColorPicker>
            </div>
            <div class="audio-control">
                <span class=" flex items-center mx-2"
                    >{formatTime(currentTime)}/{formatTime($duration)}</span
                >
                <div class="flex items-center">
                    <Volume2 color="#a9a6a6" class="mx-1" />
                    <input
                        class="mx-1"
                        type="range"
                        min="0.0"
                        max="1.0"
                        step="0.01"
                        bind:value={volume}
                        on:input={setVolume}
                    />
                </div>

                <div class="flex items-center">
                    <input
                        type="number"
                        bind:value={inputHours}
                        min="0"
                        placeholder="hr"
                        class="w-10 mx-1"
                    />
                    <span>:</span>
                    <input
                        type="number"
                        bind:value={inputMinutes}
                        min="0"
                        placeholder="min"
                        class="w-10 mx-1"
                    />
                    <span>:</span>
                    <input
                        type="number"
                        bind:value={inputSeconds}
                        min="0"
                        placeholder="sec"
                        class="w-10 mx-1"
                    />
                    <button
                        class="rounded-full text-white mx-2"
                        on:click={() => playFromTimestamp(inputHours, inputMinutes, inputSeconds)}
                        >Von Zeitpunkt abspielen</button
                    >
                </div>
            </div>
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
