<script lang="ts">
    import { onMount } from "svelte";
    import { onDestroy } from "svelte";
    import { io, Socket } from "socket.io-client";
    import { WEBSOCKET_URL } from "$lib/environment";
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
    import { currentTime, duration } from "$lib/audioStore";
    import { removeToast, setProgressToast, showProgressToast } from "$lib/toasts";
    import { isHover, modalPosition, wordObj } from "$lib/errorHoverStore";
    import type { position } from "./HoverErrorMarkers/types";

    export let file: string;
    export let filePath: string;

    let Peaks: {
        init: (options: PeaksOptions, callback?: PeaksInitCallback) => void;
    };

    let peaksInstance: PeaksInstance;
    let audioContainer: HTMLElement | null;
    let responseData: JsonWaveformData;
    let zoomviewContainer: HTMLDivElement;
    let overviewContainer: HTMLDivElement;
    let audioElement: HTMLAudioElement | null = new Audio();
    let mouseLocation: position = { x: 0, y: 0 };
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
    }

    onMount(async () => {
        setupSocket();
        const module = await import("peaks.js");
        Peaks = module.default;
        await loadWordData(filePath).catch((error) => {
            console.error("Problem with fetching word " + error);
        });
        await fetchJson().finally(() => {
            isReady.set(true);
            audioContainer!.appendChild(audioElement!);
            audioElement!.controls = true;
            initPeaks();
        });
        audioElement!.oncanplaythrough = function () {
            if (!isNaN(audioElement!.duration)) {
                duration.set(audioElement!.duration);
            }
        };
        zoomviewContainer.addEventListener("mousemove", setLocation);
        zoomviewContainer.addEventListener("mouseleave", () => {
            canOpen = false;
        });
        window.addEventListener("resize", handleResize);
    });

    onDestroy(() => {
        audioContainer!.removeChild(audioElement!);
        audioElement = null;
        isHover.set(false);
        isReady.set(false);
    });

    function drawRegion(peaks: PeaksInstance) {
        let segments: SegmentOptions[] = [];
        $filteredWords.forEach((word) => {
            segments.push({
                id: word.ID,
                startTime: word.start ?? 0,
                endTime: word.end ?? 0,
                editable: false,
                color: getColor(word.status, "wave"),
                borderColor: "#00000000"
            });
        });
        peaks.segments.add(segments);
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
                highlightOpacity: 0.5
            },
            height: 200,
            waveformColor: "rgba(227, 125, 0,1)",
            playheadColor: "rgba(169,166,166, 1)",
            wheelMode: "scroll",

            mediaElement: audioElement!,
            waveformData: {
                json: responseData
            },
            zoomLevels: [256, 512, 1024, 2048],
            segmentOptions: {
                overlay: true,
                overlayOpacity: 1,
                overlayLabelPadding: 3
            },
            axisLabelColor: "#000000dd",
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
            // Do something when the waveform is displayed and ready
            peaks?.on("peaks.ready", () => {
                peaksInstance = peaks;
                drawRegion(peaks);
            });
            peaks?.on("segments.enter", function (event) {
                currentWord.set(event.segment.id ?? "");
            });
            peaks?.on("segments.mouseenter", function (event) {
                regionIn(event.segment.id);
            });
            peaks?.on("player.playing", function (time) {
                currentTime.set(time);
            });
        });
    }

    function handleResize() {
        setTimeout(() => {
            if (peaksInstance) {
                const zoomview = peaksInstance.views.getView("zoomview");
                const overview = peaksInstance.views.getView("overview");
                if (zoomview && overview) {
                    zoomview.fitToContainer();
                    overview.fitToContainer();
                }
            }
        }, 200);
    }

    function setLocation(event: { pageX: number; pageY: number }) {
        canOpen = true;
        mouseLocation = { x: event.pageX, y: event.pageY };
    }

    function regionIn(id: string | undefined) {
        const word: WordData | undefined = $filteredWords.find(
            (obj: { ID: string }) => obj.ID === id
        );
        if (word && word.status !== "ok" && canOpen) {
            isHover.set(true);
            modalPosition.set(mouseLocation);
            wordObj.set(word);
        }
    }
</script>

<div>
    <!-- Waveform container -->
    <div id="waveform-container" bind:this={zoomviewContainer}></div>
    <!-- Overview container -->
    <div id="overview-container" bind:this={overviewContainer}></div>
    {#if !$isReady}
        <div class="loader-container">
            <div class="progress-section">Loading data....</div>
            <div class="loader"></div>
        </div>
    {/if}
    <div id="audio-container" bind:this={audioContainer}></div>
</div>

<style>
    #waveform-container {
        width: 100%;
        height: 200px;
    }

    #overview-container {
        width: 100%;
        height: 100px;
    }
    #audio-container {
        width: 100%;
        height: auto;
    }

    .loader-container {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        transform: translateY(-10em);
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
