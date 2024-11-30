<script lang="ts">
    import { onMount } from "svelte";
    import { io, Socket } from "socket.io-client";
    import { WEBSOCKET_URL } from "$lib/environment";
    import type {
        PeaksInitCallback,
        PeaksInstance,
        PeaksOptions,
        JsonWaveformData
    } from "peaks.js";
    import { isReady, loadWordData } from "$lib/dataStore";

    export let file: string;
    export let filePath: string;

    let Peaks: {
        init: (options: PeaksOptions, callback?: PeaksInitCallback) => void;
    };
    //let peaksInstance: PeaksInstance;
    let responseData: JsonWaveformData;
    let audioElement = new Audio();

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

        const socket: Socket = io(
            WEBSOCKET_URL + "?filePath=" + filePath + "/" + file.split(".")[0]
        );

        socket.on("connect", () => {
            console.log("Socket connected");
            socket.emit("request-audio");
        });
        socket.on("audio-chunk", (chunk) => {
            audioBufferList.push(chunk);
            const audioBlob = new Blob(audioBufferList, { type: "audio/webm" });
            audioElement.src = URL.createObjectURL(audioBlob);
        });
    }

    onMount(async () => {
        setupSocket();
        const module = await import("peaks.js");
        Peaks = module.default;
        void loadWordData(filePath);
        await fetchJson().finally(() => {
            initPeaks();
            isReady.set(true);
        });
    });

    // Initialize Peaks.js
    function initPeaks() {
        const options = {
            zoomview: {
                container: document.getElementById("waveform-container")
            },
            mediaElement: audioElement,

            overview: {
                container: document.getElementById("overview-container")
            },
            waveformData: {
                json: responseData
            },
            height: 200,
            zoomLevels: [256, 512, 1024, 2048],
            logger: console.warn
        };

        Peaks.init(options, function (error, peaks) {
            if (error) {
                console.error("Failed to initialize Peaks instance: " + error.message);
                return;
            }
            // Do something when the waveform is displayed and ready
            peaks?.on("peaks.ready", () => {
                console.log("Peaks.js initialized successfully!");
                //peaksInstance = peaks;
            });
        });
    }
</script>

<div>
    <!-- Waveform container -->
    <div id="waveform-container"></div>
    <!-- Overview container -->
    <div id="overview-container"></div>
    {#if !$isReady}
        <div class="loader-container">
            <div class="progress-section">Loading data....</div>
            <div class="loader"></div>
        </div>
    {:else}
        <audio bind:this={audioElement} controls>
            Your browser does not support the audio element.
        </audio>
    {/if}
</div>

<style>
    #waveform-container {
        width: 100%;
        height: 200px;
    }

    #overview-container {
        width: 100%;
        height: 50px;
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
