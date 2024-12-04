<script lang="ts">
    import { onMount } from "svelte";
    import { onDestroy } from "svelte";
    import { setProgressToast, showProgressToast } from "$lib/toasts";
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
    import { isHover, modalPosition, wordObj } from "$lib/errorHoverStore";
    import type { MousePosition } from "./HoverErrorMarkers/types";
    import { scaleLinear, select } from "d3";
    import { WEBSOCKET_URL } from "$lib/environment";

    export let file: string;
    export let filePath: string;

    $: if (($filteredWords && $isReady) || ($duration && $isReady)) {
        console.log($filteredWords, $isReady, $duration);
        drawHeatmap(Array.from($filteredWords.values()));
    }
    let Peaks: {
        init: (options: PeaksOptions, callback?: PeaksInitCallback) => void;
    };

    let worker: Worker;
    let responseData: JsonWaveformData;
    let peaksInstance: PeaksInstance;
    let audioContainer: HTMLElement | null;
    let zoomviewContainer: HTMLDivElement;
    let overviewContainer: HTMLDivElement;
    let svgElement: SVGSVGElement;

    let audioElement: HTMLAudioElement | null = new Audio();
    let zoomValues = [2205, 60, 120, 180, 300]; // in second
    let currentZoom = 1;
    let autoScroll = true;
    let canOpen = false;

    async function fetchJson() {
        try {
            const response = await fetch(WEBSOCKET_URL + "/fetch-json", {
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

    onMount(async () => {
        worker = new Worker(new URL("$lib/waveformWorker.ts", import.meta.url), { type: "module" });
        worker.postMessage({
            action: "loadAudio",
            data: { filePath: filePath + "/" + file.split(".")[0] }
        });

        audioContainer!.style.display = "none";
        const module = await import("peaks.js");
        Peaks = module.default;

        loadWordData(filePath)
            .catch((error) => {
                console.error("Problem with fetching word " + error);
            })
            .finally(() => {
                currentWord.set($filteredWords.keys().next().value ?? "");
            });

        fetchJson().finally(() => {
            worker.postMessage({ action: "prepareSegments", data: { wordDatas: $filteredWords } });
            audioContainer!.style.display = "flex";
            isReady.set(true);
            audioContainer!.appendChild(audioElement!);
        });

        const toastID = showProgressToast("audio data");
        worker.onmessage = (event) => {
            const { action, data } = event.data;
            if (action === "segmentsPrepared" && isReady) {
                initPeaks(data);
            }
            if (action === "audioPrepared" && isReady) {
                audioElement!.src = data;
                audioElement!.controls = true;
            }
            if (action === "updateToast") {
                setProgressToast(toastID, data);
            }
        };
        audioElement!.oncanplaythrough = function () {
            if (!isNaN(audioElement!.duration)) {
                duration.set(audioElement!.duration);
            }
        };

        resizeObserver.observe(zoomviewContainer);
    });

    onDestroy(() => {
        audioContainer!.removeChild(audioElement!);
        audioElement = null;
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
                drawHeatmap(Array.from($filteredWords.values()));
            }
        }
    });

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
    function initPeaks(data: SegmentOptions[]) {
        const options = {
            zoomview: {
                container: zoomviewContainer
            },
            waveformBuilderOptions: {
                scale: 2205
            },
            zoomLevels: [2205, 2256, 2512, 3024, 4048],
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
                overlay: true,
                editable: false,
                overlayOpacity: 1,
                overlayLabelPadding: 2,
                overlayCornerRadius: 6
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
                    peaks.segments.add(data);
                });
                peaks.on("overview.contextmenu", function (event) {
                    event.evt.preventDefault();
                });
                peaks.on("zoomview.contextmenu", function (event) {
                    event.evt.preventDefault();
                });

                peaks.on("segments.mouseenter", function (event) {
                    if (canOpen) {
                        const mousePosition = { x: event.evt.pageX, y: event.evt.pageY };
                        regionHover($filteredWords.get(event.segment.id ?? ""), mousePosition);
                    }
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
            .attr("x", (d: WordData) => xScale(d.start ?? 0))
            .attr("y", 30)
            .attr("width", (d: WordData) => xScale((d.end ?? 0) - (d.start ?? 0)))
            .attr("height", barHeight - 30)
            .attr("fill", (d: WordData) => getColor(d.status, "heatmap"));
    }
</script>

<div>
    <!-- Waveform container -->
    <div
        id="waveform-container"
        role="presentation"
        bind:this={zoomviewContainer}
        on:mouseenter={() => {
            canOpen = true;
        }}
    ></div>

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

    <!-- Overview container -->
    <svg bind:this={svgElement}></svg>
    <div
        id="overview-container"
        role="presentation"
        bind:this={overviewContainer}
        on:mouseenter={() => {
            canOpen = false;
            isHover.set(false);
        }}
    ></div>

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
        transform: translateY(-18em);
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
