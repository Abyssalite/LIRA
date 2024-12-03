<script lang="ts">
    import { onMount } from "svelte";
    import { onDestroy } from "svelte";
    import { io, Socket } from "socket.io-client";
    import { WEBSOCKET_URL } from "$lib/environment";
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
        filteredWords,
        getColor,
        isReady,
        loadWordData,
        type WordData
    } from "$lib/dataStore";
    import { duration } from "$lib/audioStore";
    import { removeToast, setProgressToast, showProgressToast } from "$lib/toasts";
    import { isHover, modalPosition, wordObj } from "$lib/errorHoverStore";
    import type { position } from "./HoverErrorMarkers/types";

    export let file: string;
    export let filePath: string;

    let Peaks: {
        init: (options: PeaksOptions, callback?: PeaksInitCallback) => void;
    };

    let responseData: JsonWaveformData;
    let peaksInstance: PeaksInstance;
    let audioContainer: HTMLElement | null;
    let zoomviewContainer: HTMLDivElement;
    let overviewContainer: HTMLDivElement;
    let audioElement: HTMLAudioElement | null = new Audio();
    let mouseLocation: position = { x: 0, y: 0 };
    let zoomValues = [10, 60, 120, 180, 300]; // in second
    let currentZoom = 1;
    let autoScroll = true;
    let toadID: number;
    let canOpen = false;

    async function fetchJson() {
        try {
            const response = await fetch("http://localhost:3000/fetch-json", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ jsonPath: filePath + "/" + file.split(".")[0] })
            });

            if (!response.ok) {
                throw new Error(`Server Error: ${response.statusText}`);
            }

            responseData = await response.json();
        } catch (err) {
            console.error("Error fetching JSON file:", err);
        }
    }

    // Set up WebSocket to receive audio data
    function setupSocket() {
        let audioBufferList: ArrayBuffer[] = [];
        let numberOfChunks: number;
        const socket: Socket = io(
            WEBSOCKET_URL + "?filePath=" + filePath + "/" + file.split(".")[0]
        );
        socket.on("connect", () => {
            audioBufferList = [];
            removeToast(toadID);
            toadID = showProgressToast("audio data");
            console.log("Socket connected");
            socket.emit("request-audio");
        });
        socket.on("num-data", (num) => {
            numberOfChunks = num;
        });
        socket.on("audio-chunk", (chunk) => {
            audioBufferList.push(chunk);
            const audioBlob = new Blob(audioBufferList, { type: "audio/webm" });
            console.log(audioBufferList.length);
            setProgressToast(toadID, audioBufferList.length / numberOfChunks);
            if (numberOfChunks === audioBufferList.length && audioElement)
                audioElement.src = URL.createObjectURL(audioBlob);
        });
        socket.on("disconnect", () => {
            audioBufferList = [];
            console.log("Client disconnected");
        });
    }

    onMount(async () => {
        audioContainer!.style.display = "none";
        setupSocket();
        const module = await import("peaks.js");
        Peaks = module.default;

        await loadWordData(filePath).catch((error) => {
            console.error("Problem with fetching word " + error);
        });
        await fetchJson().finally(() => {
            currentWord.set($filteredWords.keys().next().value ?? "");
            audioContainer!.appendChild(audioElement!);
            audioElement!.controls = true;

            initPeaks();
            audioContainer!.style.display = "flex";
            isReady.set(true);
        });
        audioElement!.oncanplaythrough = function () {
            if (!isNaN(audioElement!.duration)) {
                duration.set(audioElement!.duration);
            }
        };

        resizeObserver.observe(zoomviewContainer);
        zoomviewContainer.addEventListener("mousemove", setLocation);
        zoomviewContainer.addEventListener("mouseleave", () => {
            setTimeout(() => {
                canOpen = false;
            }, 65);
        });
    });

    onDestroy(() => {
        audioContainer!.removeChild(audioElement!);
        audioElement = null;
        isHover.set(false);
        isReady.set(false);
    });

    const setLocation = _.debounce((event: { pageX: number; pageY: number }) => {
        canOpen = true;
        mouseLocation = { x: event.pageX, y: event.pageY };
    }, 60);

    const regionHover = _.debounce((word: WordData | undefined) => {
        if (word && word.status !== "ok") {
            isHover.set(true);
            modalPosition.set(mouseLocation);
            wordObj.set(word);
        }
    }, 240);

    const resizeObserver = new ResizeObserver(() => {
        if (peaksInstance) {
            const zoomview = peaksInstance.views.getView("zoomview");
            const overview = peaksInstance.views.getView("overview");
            if (zoomview && overview) {
                zoomview.fitToContainer();
                overview.fitToContainer();
            }
        }
    });

    function drawRegion(peaks: PeaksInstance) {
        let segments: SegmentOptions[] = [];
        $filteredWords.forEach((word) => {
            if (word.status === "ok") {
                segments.push({
                    id: word.ID,
                    startTime: word.start ?? 0,
                    endTime: word.start ?? 0,
                    editable: false,
                    color: getColor(word.status, "wave"),
                    borderColor: "#00000000"
                });
            } else {
                segments.push({
                    id: word.ID,
                    startTime: word.start ?? 0,
                    endTime: word.end ?? 0,
                    editable: false,
                    color: getColor(word.status, "wave"),
                    borderColor: "#00000000"
                });
            }
        });
        peaks.segments.add(segments);
    }

    // Update zoom level based on slider input
    function updateZoom() {
        if (peaksInstance) {
            const view = peaksInstance.views.getView("zoomview");
            if (view) {
                view.setZoom({ seconds: zoomValues[currentZoom] });
            }
        }
    }

    function autoCenter() {
        if (peaksInstance) {
            const view = peaksInstance.views.getView("zoomview");
            if (view) {
                view.enableAutoScroll(autoScroll);
            }
        }
    }

    // Initialize Peaks.js
    // Require bbc/audiowaveform to process the Waveform
    function initPeaks() {
        const options = {
            zoomview: {
                container: zoomviewContainer
            },
            overview: {
                container: overviewContainer,
                highlightOpacity: 0.3
            },
            waveformColor: "rgba(227, 125, 0,1)",
            playheadColor: "rgba(169,166,166, 1)",

            mediaElement: audioElement!,
            waveformData: {
                json: responseData
            },
            segmentOptions: {
                overlay: true,
                overlayOpacity: 1,
                overlayLabelPadding: 2,
                editable: false
            },
            axisLabelColor: "#000000cc",

            enablePoints: false,
            emitCueEvents: true,
            keyboard: true,
            nudgeIncrement: 1,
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
                    peaksInstance = peaks;
                    drawRegion(peaks);
                });
                peaks.on("overview.contextmenu", function (event) {
                    event.evt.preventDefault();
                });
                peaks.on("zoomview.contextmenu", function (event) {
                    event.evt.preventDefault();
                });
                peaks.on("segments.mouseleave", function (event) {
                    event.evt.preventDefault();
                });

                peaks.on("segments.mouseenter", function (event) {
                    if (canOpen) {
                        event.evt.preventDefault();
                        regionHover($filteredWords.get(event.segment.id ?? ""));
                    }
                });

                peaks.on("segments.enter", function (event) {
                    currentWord.set(event.segment.id ?? "");
                });
            }
        });
    }
</script>

<div>
    <!-- Waveform container -->
    <div id="waveform-container" bind:this={zoomviewContainer}></div>
    <!-- Overview container -->
    <div id="overview-container" bind:this={overviewContainer}></div>

    <div id="audio-container" bind:this={audioContainer}>
        <div>
            Zoom:<input
                type="range"
                min="0"
                max="4"
                bind:value={currentZoom}
                on:input={updateZoom}
                step="1"
                style="margin-left: 5px;"
            />
        </div>
        <div>
            <input
                type="checkbox"
                bind:checked={autoScroll}
                on:change={autoCenter}
                style="margin-right: 5px;"
            />Zentrieren
        </div>
    </div>

    {#if !$isReady}
        <div class="loader-container">
            <div class="progress-section">Loading data....</div>
            <div class="loader"></div>
        </div>
    {/if}
</div>

<style>
    #waveform-container {
        width: 100%;
        height: 300px;
    }

    #overview-container {
        width: 100%;
        height: 100px;
    }
    #audio-container {
        width: 100%;
        height: 50px;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .loader-container {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        transform: translateY(-14em);
    }

    .loader {
        border: 4px solid #f3f3f3;
        border-top: 4px solid #f97316;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        animation: spin 1s linear infinite;
        display: inline-block;
    }
    .progress-section {
        font-weight: bold;
        text-align: center;
        font-size: 1.5rem;
    }
    @keyframes spin {
        0% {
            transform: rotate(0deg);
        }
        100% {
            transform: rotate(360deg);
        }
    }
</style>
