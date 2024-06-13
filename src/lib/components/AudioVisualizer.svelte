<script lang="ts">
    import { onMount } from "svelte";
    import WaveSurfer from "wavesurfer.js";
    import { io, Socket } from "socket.io-client";
    import { currentTime, duration } from "$lib/audioStore";

    let wavesurfer: WaveSurfer;
    const socket: Socket = io("http://localhost:3000");

    let audioBufferList: ArrayBuffer[] = [];
    let formattedCurrentTime = "00:00:00";
    let formattedDuration = "00:00:00";

    onMount((): void => {
        wavesurfer = WaveSurfer.create({
            container: "#waveform",
            waveColor: "rgb(200, 0, 200)",
            progressColor: "rgb(100, 0, 100)",
            cursorColor: "#ddd5e9",
            cursorWidth: 2,
            barWidth: 2,
            barGap: 1,
            barRadius: 2,
            minPxPerSec: 100,
            dragToSeek: true,
            height: 200
        });

        // Update current time during audio playback
        wavesurfer.on("audioprocess", () => {
            updateCurrentTime();
        });

        // Set duration when audio is ready
        wavesurfer.on("ready", () => {
            const dur = wavesurfer.getDuration();
            duration.set(dur);
            formattedDuration = formatTime(dur);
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
    });

    function togglePlay(): void {
        void wavesurfer.playPause();
    }

    function seek(event: MouseEvent): void {
        const target: HTMLElement | null = event.target as HTMLElement;
        if (target) {
            const progress: number = event.offsetX / target.clientWidth;
            wavesurfer.seekTo(progress);
            updateCurrentTime();
        }
    }

    function zoom(event: Event): void {
        const value: number = (event.target as HTMLInputElement).valueAsNumber;
        wavesurfer.zoom(value);
    }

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

    function backward5s(): void {
        const current = wavesurfer.getCurrentTime();
        const newTime = Math.max(0, current - 5);
        wavesurfer.seekTo(newTime / wavesurfer.getDuration());
        updateCurrentTime();
    }

    function forward5s(): void {
        const current = wavesurfer.getCurrentTime();
        const duration = wavesurfer.getDuration();
        const newTime = Math.min(duration, current + 5);
        wavesurfer.seekTo(newTime / duration);
        updateCurrentTime();
    }

    function updateCurrentTime(): void {
        const current = wavesurfer.getCurrentTime();
        currentTime.set(current);
        formattedCurrentTime = formatTime(current);
    }

    function formatTime(time: number): string {
        const hours: number = Math.floor(time / 3600);
        const minutes: number = Math.floor((time % 3600) / 60);
        const seconds: number = Math.floor(time % 60);
        return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }
</script>

<div id="waveform" role="button" tabindex="0" on:click={seek} on:keydown={handleKey}></div>

<div class="controls">
    <label>
        Zoom: <input type="range" min="1" max="1000" value="100" on:input={zoom} />
    </label>

    <label><input type="checkbox" checked value="autoCenter" /> Auto center</label>

    <div style="margin: 1em 0 2em;">
        <button id="play" on:click={togglePlay}>Play/Pause</button>
        <button id="backward" on:click={backward5s}>Backward 5s</button>
        <button id="forward" on:click={forward5s}>Forward 5s</button>
    </div>
</div>

<div class="timestamp">
    <span>{formattedCurrentTime} / {formattedDuration}</span>
</div>

<style>
    #waveform {
        width: 100%;
        height: 200px;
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
</style>
