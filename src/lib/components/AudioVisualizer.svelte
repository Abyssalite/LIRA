<script lang="ts">
    import { onMount } from "svelte";
    import { io, Socket } from "socket.io-client";
    import { WEBSOCKET_URL } from "$lib/environment";
    import type { PeaksInitCallback, PeaksInstance, PeaksOptions } from "peaks.js";

    export let filePath: string;
    let isReady = false;
    let Peaks: {
        init: (options: PeaksOptions, callback?: PeaksInitCallback | undefined) => void;
    };
    let peaksInstance: PeaksInstance;
    

    let audioElement = new Audio();
    audioElement.controls = true;
    document.body.appendChild(audioElement);

    // Set up WebSocket to receive audio data
    function setupSocket() {
        let audioBufferList: ArrayBuffer[] = [];

        const socket: Socket = io(WEBSOCKET_URL + "?filePath=" + filePath);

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
        const module = await import("peaks.js");
        Peaks = module.default;

        initPeaks();
        setupSocket();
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
            webAudio: {
                audioContext: new AudioContext(),
                multiChannel: false
            },
            height: 200,
            zoomLevels: [256, 512, 1024, 2048],
            logger: console.warn
        };

        Peaks.init(options, function (error, peaks) {
            if (error) {
                console.error("Failed to initialize Peaks instance: " + error);
                return;
            }
            // Do something when the waveform is displayed and ready
            peaks?.on("peaks.ready", () => {
                console.log("Peaks.js initialized successfully!");
                peaksInstance=peaks;
                isReady = true;
            });
        });
    }

    function setData () {
      const options = {
            mediaElement: audioElement,
            webAudio: {
            },

        };

       peaksInstance.setSource(options, function(error) {
          if (error) {
                console.error('setSource error', error);
                return;
          }
        });
    }
</script>

<div>

    <!-- Waveform container -->
    <div id="waveform-container"></div>
    <!-- Overview container -->
    <div id="overview-container"></div>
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
    @keyframes spin {
        0% {
            transform: rotate(0deg);
        }
        100% {
            transform: rotate(360deg);
        }
    }
</style>
