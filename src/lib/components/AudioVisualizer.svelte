<!--
"This Svelte @component is responsible for visualizing audio data using Peaks.js and D3.js. 
It provides controls for playing, pausing, skipping and zooming into the audio waveform. 
The audio waveform is created with the bbc/audiowaveform tool and displayed with Peaks.js. 
Additionally, a heatmap of word data and audio errors is displayed. 
The component also handles keyboard shortcuts and updates the data stores accordingly."
-->

<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { setProgressToast, showInfoToast, showProgressToast, removeToast } from "$lib/toasts";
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
        loadSavedColors,
        wordColors,
        type WordData,
        allWords
    } from "$lib/stores/dataStore";
    import {
        audioErrorsData,
        duration,
        loadAudioErrors,
        type AudioRange
    } from "$lib/stores/audioStore";
    import { hoverTuple, deleteTuple, type MousePosition } from "$lib/stores/errorHoverStore";
    import { scaleLinear, select } from "d3";
    import { FastForward, Pause, Play, Rewind, Volume2 } from "lucide-svelte";
    import ColorPicker from "./colorPicker.svelte";
    import { SVELTE_URL, WEBSOCKET_URL } from "$lib/environment";
    import CuttingOption from "./CuttingOption.svelte";
    import ErrorExportButton from "$lib/components/errorExportButton.svelte";
    import { initComments } from "./HoverErrorMarkers/browser";

    export let file: string;
    export let filePath: string;
    export let projectName: string;
    export let sessionName: string;

    let Peaks: {
        init: (options: PeaksOptions, callback?: PeaksInitCallback) => void;
    };

    let worker: Worker;
    let responseData: JsonWaveformData;
    let peaksInstance: PeaksInstance;
    let zoomviewContainer: HTMLDivElement;
    let overviewContainer: HTMLDivElement;
    let svgElement: SVGSVGElement;
    let audioElement: HTMLAudioElement | null = new Audio();

    let inputHours = 0,
        inputMinutes = 0,
        inputSeconds = 0;
    let zoomValues = [300, 240, 180, 120, 60, 30, 20, 10]; // in second
    let currentZoom = 6;
    let autoScroll = true;
    let currentTime = 0;
    let volume = 1.0;
    let isPlaying = false;

    let errorNumber = "?";

    $: if ($isReady && ($fWord || $duration || $audioErrorsData)) {
        drawHeatmap();
    }

    $: if ($deleteTuple[0] && peaksInstance) {
        void removeRegion($deleteTuple[1]);
    }
    /**
     * Fetches the JSON data from the server.
     */
    async function fetchJson() {
        try {
            const response = await fetch(WEBSOCKET_URL + "/fetch-json", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ jsonPath: filePath + file.split(".")[0] })
            });

            if (!response.ok) {
                throw new Error(`Server Error: ${response.statusText}`);
            }

            responseData = await response.json();
        } catch (err) {
            console.error("Error fetching JSON file:", err);
        }
    }

    /**
     * Fetches the error number from the server.
     */
    async function fetchErrorNumber() {
        try {
            const response = await fetch(
                `${SVELTE_URL}/api/v1/readErrorFile?` +
                    `projectName=${encodeURIComponent(projectName)}` +
                    `&sessionName=${encodeURIComponent(sessionName)}`
            );

            if (!response.ok) {
                throw new Error(`Server Error: ${response.statusText}`);
            }

            const data = await response.json();
            console.log("Extracted number:", data.number);
            errorNumber = String(data.number);
        } catch (err) {
            console.error("Error fetching the number:", err);
            errorNumber = "Fehler";
        }
    }
    /**
This Svelte component initializes an audio visualizer using a web worker
and various audio processing libraries. 
When the component is mounted, it sets up the web worker to handle audio
processing tasks and loads the necessary audio data. 
It also retrieves saved visualizer colors and initializes comments related to the audio file. 
For waveform visualization, the component dynamically imports the Peaks.js
library and loads word data, setting the current word accordingly. 
Additionally, it processes audio error data from a JSON file and fetches extra JSON data,
sending it to the worker for segment preparation.
A progress toast is displayed while the audio data loads,
and event listeners are established to handle messages from the worker. 
These messages manage segment preparation, set the audio source once the file is ready,
update the progress toast, 
and track mistakes, adjusting the current word and playback position if errors are found.
If no mistakes are detected, the component handles this case appropriately.
The audio element itself is initialized with event listeners to update its duration and
track playback time. 
It also ensures that the current word updates correctly during playback.
Additionally, mouse interactions within the overview container control pausing and
resuming playback,while hover states are reset when the mouse enters the container.    */
    onMount(async () => {
        // Initialisiere den Worker
        worker = new Worker(new URL("$lib/worker/waveformWorker.ts", import.meta.url), {
            type: "module"
        });
        // Lade Audio-Daten im Worker
        worker.postMessage({
            action: "loadAudio",
            data: { filePath: filePath + file.split(".")[0] }
        });

        // Lade gespeicherte Farben
        loadSavedColors();
        void initComments(filePath);
        const module = await import("peaks.js");
        Peaks = module.default;

        // Lade Wörterdaten
        await loadWordData(filePath)
            .then(() => {
                currentWord.set($fWord.keys().next().value ?? "");
            })
            .catch((error) => {
                console.error("Problem with fetching word: " + error);
            });

        // Lade Audio-Fehlerdaten
        const fileName = "audio-errors.json";
        // Erzeuge den JSON-Dateinamen aus der MP3-Datei

        await loadAudioErrors(filePath, fileName).catch((error) => {
            console.error("Problem beim Laden der Audio-Fehlerdaten:", error);
        });

        // Lade JSON-Daten und sende sie an den Worker zur Vorbereitung der Segmente
        await fetchJson()
            .then(() => {
                worker.postMessage({
                    action: "prepareSegments",
                    data: { wordDatas: $fWord, audioErrors: $audioErrorsData, colors: $wordColors }
                });
            })
            .catch((error) => {
                console.error("Problem with fetching JSON: " + error);
            });

        const toastID = showProgressToast("audio data");

        // Worker-Nachrichten behandeln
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
                removeToast(0);
                showInfoToast("Kein Fehler gefunden");
            }
        };

        // Audio-Element initialisieren
        if (audioElement) {
            audioElement.oncanplaythrough = () => {
                duration.set(audioElement?.duration ?? 0);
            };
            audioElement.addEventListener("timeupdate", () => {
                currentTime = audioElement?.currentTime ?? 0;
                //console.warn("Current Time: " + currentTime);
                currentWord.set(
                    $allWords.find((word) => word.start <= currentTime && word.end >= currentTime)
                        ?.ID ?? ""
                );
            });

            resizeObserver.observe(zoomviewContainer);
            overviewContainer.addEventListener("mousedown", () => {
                audioElement?.pause();
            });
            overviewContainer.addEventListener("mouseup", () => {
                if (isPlaying) void audioElement?.play();
            });
            overviewContainer.addEventListener("mouseenter", () => {
                hoverTuple.set([false, { x: 0, y: 0 }, {} as WordData | AudioRange]);
            });
        }

        await fetchErrorNumber();
    });

    onDestroy(() => {
        worker.terminate();
        peaksInstance?.destroy();
        if (audioElement) {
            audioElement.src = "";
            audioElement = null;
        }
        duration.set(0);
        isReady.set(false);
        hoverTuple.set([false, { x: 0, y: 0 }, {} as WordData | AudioRange]);
    });

    const regionHover = _.debounce((segmentId: string, mousePosition: MousePosition) => {
        const find = $fWord.get(segmentId);
        if (find && find.status !== "ok") {
            hoverTuple.set([true, mousePosition, find as WordData]);
        } else {
            const find = $audioErrorsData.get(segmentId);
            if (find) {
                hoverTuple.set([true, mousePosition, find as AudioRange]);
            }
        }
    }, 200);

    const resizeObserver = new ResizeObserver(() => {
        if (peaksInstance) {
            const zoomview = peaksInstance.views.getView("zoomview");
            const overview = peaksInstance.views.getView("overview");

            if (zoomview && overview) {
                zoomview.fitToContainer();
                overview.fitToContainer();
                drawHeatmap();
            }
        }
    });

    const findMistake = (forward: boolean) => {
        if (forward && audioElement)
            worker.postMessage({
                action: "findMistake",
                data: {
                    audioErrors: $audioErrorsData,
                    wordDatas: $fWord,
                    currentWord: audioElement.currentTime,
                    forward: forward
                }
            });
        else if (audioElement)
            worker.postMessage({
                action: "findMistake",
                data: {
                    audioErrors: $audioErrorsData,
                    wordDatas: $fWord,
                    currentWord: audioElement.currentTime,
                    forward: forward
                }
            });
    };

    // Update zoom level based on slider input
    function updateZoom() {
        if (peaksInstance) {
            const view = peaksInstance.views.getView("zoomview");
            if (view) {
                view.setZoom({ seconds: zoomValues[currentZoom] });
            }
        }
    }

    function setVolume() {
        if (audioElement) {
            audioElement.volume = volume;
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
        const find = $fWord.get(ID);
        if (find) {
            const updatedWord = {
                ...find,
                status: "ok"
            };

            fWord.update((map) => {
                const updatedMap = new Map(map);
                updatedMap.set(ID, updatedWord);
                return updatedMap;
            });
            peaksInstance.segments.removeById(ID);
            select(`#rect-${ID}`).remove();
        } else {
            const find = $audioErrorsData.get(ID);
            if (find) {
                const updatedWord = {
                    ...find,
                    status: "ok"
                };

                audioErrorsData.update((map) => {
                    const updatedMap = new Map(map);
                    updatedMap.set(ID, updatedWord);
                    return updatedMap;
                });
                peaksInstance.segments.removeById(ID);
                select(`#rect-${ID}`).remove();
            } else console.error("Fehler beim Löschen des Wortfehlers");
        }
        deleteTuple.set([false, ""]);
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
                overlayCornerRadius: 3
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
                    updateZoom();
                });
                peaks.on("overview.contextmenu", function (event) {
                    event.evt.preventDefault();
                });
                peaks.on("zoomview.contextmenu", function (event) {
                    event.evt.preventDefault();
                });

                peaks.on("segments.mouseenter", function (event) {
                    const mousePosition = { x: event.evt.pageX, y: event.evt.pageY };
                    const segment = event.segment.id;
                    if (segment) regionHover(segment, mousePosition);
                });
            }
        });
    }

    //New home for heatmap
    function drawHeatmap() {
        const wordData = Array.from($fWord.values());
        const audioError = Array.from($audioErrorsData.values());
        const containerWidth = overviewContainer.clientWidth;
        const height = 45;
        const barHeight = 45;
        const xScale = scaleLinear().domain([0, $duration]).range([1, containerWidth]);

        const svg = select(svgElement).attr("width", containerWidth).attr("height", height);
        svg.selectAll("*").remove();

        // Filter out words with status "ok"
        const filteredWordData = wordData.filter((d) => d.status !== "ok");

        // Draw rectangles representing word data
        svg.selectAll("rect.word")
            .data(filteredWordData)
            .enter()
            .append("rect")
            .attr("class", "word")
            .attr("id", (d: WordData) => `rect-${d.ID}`)
            .attr("x", (d: WordData) => xScale(d.start ?? 0))
            .attr("y", 30)
            .attr("width", (d: WordData) => xScale((d.end ?? 0) - (d.start ?? 0)))
            .attr("height", barHeight - 30)
            .attr("fill", (d: WordData) => getColor(d.status, "heatmap"));

        const filteredAudioError = audioError.filter((d) => d.status !== "ok");

        // Draw rectangles representing audio error data
        svg.selectAll("rect.error")
            .data(filteredAudioError)
            .enter()
            .append("rect")
            .attr("class", "error")
            .attr("id", (d) => `rect-${d.ID}`)
            .attr("x", (d) => xScale(d.start))
            .attr("y", 30)
            .attr("width", (d) => xScale(d.end - d.start))
            .attr("height", barHeight - 30)
            .attr("fill", getColor("audioErrors", "heatmap"));
    }

    /**
     * Keyboard shortcuts for specific functions.s
     */
    document.addEventListener("keydown", function (event) {
        if (!$hoverTuple[0]) {
            if (event.key === "ArrowRight") {
                event.preventDefault();
                skipTime(5);
            }
            if (event.key === "ArrowLeft") {
                event.preventDefault();
                skipTime(-5);
            }
            if (event.key === "n") {
                findMistake(true);
            }
            if (event.key === "v") {
                findMistake(false);
            }
            if (event.key === " ") {
                event.preventDefault();
                event.stopPropagation();
                togglePlay();
            }
        }
    });
</script>

<!-- 
@component
This component initializes WaveSurfer and manages audio streaming via socket.io.
Provides controls for playing, pausing, seeking, and zooming the audio waveform.
Streamed audio chunks are coming from server.js via socket.io. The waveform is 
displayed using the WaveSurfer library. The audio is streamed in chunks and 
played back in real-time. The user can play, pause, seek, and zoom the waveform. 
The current time and duration are displayed in HH:MM:SS format. 
The waveform is displayed in a canvas element. The user can click on the waveform to seek
to a specific position. The user can also use the keyboard to seek to the center of the waveform.
-->

<div>
    <!-- Waveform container -->
    <div id="waveform-container" role="presentation" bind:this={zoomviewContainer}></div>

    {#if !$isReady}
        <div class="loader-container">
            <div class="progress-section">Daten laden....</div>
            <div class="loader"></div>
        </div>
    {:else}
        <div class="control">
            <div class="wave-control">
                <div class="flex items-center">
                    Zoom:<input
                        class="mx-2"
                        type="range"
                        min="0"
                        max="7"
                        bind:value={currentZoom}
                        on:input={updateZoom}
                        step="1"
                    />
                </div>
                <div class="flex items-center">
                    <input
                        class="mx-2"
                        type="checkbox"
                        bind:checked={autoScroll}
                        on:change={autoCenter}
                    />Zentrieren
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
                <CuttingOption></CuttingOption>
            </div>
            <div class="audio-control justify-between">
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

                <div class="flex justify-between items-center">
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
                        class="rounded-full text-white mx-2 whitespace-nowrap"
                        on:click={() => playFromTimestamp(inputHours, inputMinutes, inputSeconds)}
                        >Von Zeitpunkt abspielen</button
                    >
                </div>
                <div>
                    <button class="rounded-full text-white mx-2 whitespace-nowrap">
                        <ErrorExportButton {projectName} {sessionName}></ErrorExportButton>
                    </button>
                </div>
                <div class="flex justify-end">
                    <p
                        class="
                        bg-red-400
                        text-white
                        px-4 py-2
                        rounded-full
                        font-bold
                        whitespace-nowrap
                        "
                    >
                        Fehler: {errorNumber}
                    </p>
                </div>
            </div>
        </div>
    {/if}

    <!-- Overview container -->
    <svg style="width: 100%;" bind:this={svgElement}></svg>
    <div id="overview-container" role="presentation" bind:this={overviewContainer}></div>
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

    .wave-control {
        margin: 0.5em;
        width: 100%;
        height: 50px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        max-width: 1000px;
    }
    .audio-control {
        margin: 0.5em;
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;
        max-width: 800px;
    }
    .control {
        margin: 0 1em 0 1em;
        display: flex;
        flex-direction: column;
        overflow: hidden;
    }

    .loader-container {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        transform: translateY(-6em);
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

    button {
        padding: 0.5em 1em;
        font-size: 16px;
        background-color: rgb(169, 166, 166);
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
