<script lang="ts">
    import { onMount, onDestroy } from "svelte";
    import { get } from "svelte/store";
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
        loadSavedColors,
        type WordData,
        audioWrong,
        audioExtra,
        audioMissing,
        audioSilence,
        audioErrors,
        loadAudioErrors
    } from "$lib/dataStore";
    import { duration } from "$lib/audioStore";
    import { isHover, modalPosition, wordObj, isDelete } from "$lib/errorHoverStore";
    import type { MousePosition } from "./HoverErrorMarkers/types";
    import { scaleLinear, select } from "d3";
    import { FastForward, Pause, Play, Rewind, Volume2 } from "lucide-svelte";
    import ColorPicker from "./colorPicker.svelte";
    import { WEBSOCKET_URL } from "$lib/environment";

    export let file: string;
    export let filePath: string;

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
    let zoomValues = [2205, 2512, 3024, 4048]; //[300, 240, 180, 120, 60, 10]; // in second
    let currentZoom = 2;
    let autoScroll = true;
    let currentTime = 0;
    let volume = 1.0;
    let isPlaying = false;

    let audioErrorsData: { startTime: number; endTime: number; value: number }[] = [];

    $: if ($fWord || $duration || $isDelete) {
        if (($fWord && $isReady) || ($duration && $isReady))
            drawHeatmap(Array.from($fWord.values()), audioErrorsData);
        if ($isDelete && peaksInstance) void removeRegion($wordObj.ID);
    }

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

    onMount(async () => {
        // Lade gespeicherte Farben
        loadSavedColors();

        // Farben aus den Stores holen und an den Worker senden
        const colors = {
            audioWrong: get(audioWrong),
            audioExtra: get(audioExtra),
            audioMissing: get(audioMissing),
            audioSilence: get(audioSilence),
            audioErrors: get(audioErrors)
        };

        // Initialisiere den Worker und sende Farben
        worker = new Worker(new URL("$lib/worker/waveformWorker.ts", import.meta.url), {
            type: "module"
        });
        worker.postMessage({ action: "initializeColors", data: colors });

        // Lade Audio-Daten im Worker
        worker.postMessage({
            action: "loadAudio",
            data: { filePath: filePath + file.split(".")[0] }
        });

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
        const fileName = file.split(".")[0] + "_audio-errors.json";
        // Erzeuge den JSON-Dateinamen aus der MP3-Datei

        try {
            audioErrorsData = await loadAudioErrors(filePath, fileName);
            console.log("Geladene Audio-Fehlerdaten:", audioErrorsData);
        } catch (error) {
            console.error("Problem beim Laden der Audio-Fehlerdaten:", error);
        }

        // Lade JSON-Daten und sende sie an den Worker zur Vorbereitung der Segmente
        await fetchJson()
            .then(() => {
                worker.postMessage({
                    action: "prepareSegments",
                    data: { wordDatas: $fWord, audioErrorsData }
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
                showInfoToast("Can't find mistake");
            }
        };

        // Audio-Element initialisieren
        if (audioElement) {
            audioElement.oncanplaythrough = () => {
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
        peaksInstance?.destroy();
        if (audioElement) {
            audioElement.src = "";
            audioElement = null;
        }
        duration.set(0);
        isHover.set(false);
        isReady.set(false);
    });

    const regionHover = _.debounce(
        (segmentId: string | undefined, mousePosition: MousePosition) => {
            if (segmentId) {
                const word = $fWord.get(segmentId);
                if (word && word.status !== "ok") {
                    isHover.set(true);
                    modalPosition.set(mousePosition);
                    wordObj.set(word);
                }
            }
        },
        200
    );

    const resizeObserver = new ResizeObserver(() => {
        if (peaksInstance) {
            const zoomview = peaksInstance.views.getView("zoomview");
            const overview = peaksInstance.views.getView("overview");

            if (zoomview && overview) {
                zoomview.fitToContainer();
                overview.fitToContainer();
                drawHeatmap(Array.from($fWord.values()), audioErrorsData);
            }
        }
    });

    const findMistake = (forward: boolean) => {
        if (audioElement) {
            const currentTime = audioElement.currentTime;

            // Fehlerliste sortieren und nur Wörter mit Status ungleich "ok" berücksichtigen
            const filteredErrors = Array.from($fWord.values())
                .filter((word) => word.status !== "ok") // Nur Wörter mit Fehlerstatus
                .sort((a, b) => (a.start ?? 0) - (b.start ?? 0));

            if (!forward) {
                // Rückwärtssuche: Finde den letzten Fehler vor der aktuellen Zeit
                const targetError = filteredErrors
                    .slice()
                    .reverse() // Umgekehrte Reihenfolge für einfache Rückwärtssuche
                    .find((error) => currentTime > (error.end ?? 0) + 0.5);
                // Überspringe aktuelle Fehler

                if (targetError) {
                    currentWord.set(targetError.ID);
                    audioElement.currentTime = Math.max(targetError.start ?? 0, 0.01);
                } else {
                    showInfoToast("Kein vorheriger Fehler gefunden.");
                }
            } else {
                // Vorwärtssuche: Finde den nächsten Fehler nach der aktuellen Zeit
                const targetError = filteredErrors.find(
                    (error) => currentTime < (error.start ?? 0)
                    // Nächster Fehler beginnt nach aktueller Zeit
                );

                if (targetError) {
                    currentWord.set(targetError.ID);
                    audioElement.currentTime = Math.max(targetError.start ?? 0, 0.01);
                } else {
                    showInfoToast("Kein nächster Fehler gefunden.");
                }
            }
        }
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
            zoomLevels: zoomValues,
            waveformBuilderOptions: {
                scale: 2205
            },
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
                    regionHover(event.segment.id, mousePosition);
                });

                peaks.on("segments.enter", function (event) {
                    currentWord.set(event.segment.id ?? "");
                });
            }
        });
    }

    //New home for heatmap
    function drawHeatmap(
        wordData: WordData[],
        audioErrors: { startTime: number; endTime: number; value: number }[]
    ) {
        const containerWidth = overviewContainer.clientWidth;
        const height = 45;
        const barHeight = 45;
        const xScale = scaleLinear().domain([0, $duration]).range([0, containerWidth]);

        const svg = select(svgElement).attr("width", containerWidth).attr("height", height);
        svg.selectAll("*").remove();

        // Filter out words with status "ok"
        const filteredData = wordData.filter((d) => d.status !== "ok");

        // Draw rectangles representing word data
        svg.selectAll("rect.word")
            .data(filteredData)
            .enter()
            .append("rect")
            .attr("class", "word")
            .attr("id", (d: WordData) => `rect-${d.ID}`)
            .attr("x", (d: WordData) => xScale(d.start ?? 0))
            .attr("y", 30)
            .attr("width", (d: WordData) => xScale((d.end ?? 0) - (d.start ?? 0)))
            .attr("height", barHeight - 30)
            .attr("fill", (d: WordData) => getColor(d.status, "heatmap"));

        // Draw rectangles representing audio error data
        svg.selectAll("rect.error")
            .data(audioErrors)
            .enter()
            .append("rect")
            .attr("class", "error")
            .attr("x", (d) => xScale(d.startTime / 1000))
            .attr("y", 30)
            .attr("width", (d) => xScale((d.endTime - d.startTime) / 1000))
            .attr("height", barHeight - 30)
            .attr("fill", getColor("audioErrors", "heatmap"));
    }

    /**
     * Keyboard shortcuts for specific functions.s
     */
    document.addEventListener("keydown", function (event) {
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
    });
</script>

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
                        max="5"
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
    {/if}

    <!-- Overview container -->
    <svg bind:this={svgElement}></svg>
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
        transform: translateY(-8em);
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
