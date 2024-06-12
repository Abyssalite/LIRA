<script lang="ts">
	import { onMount } from "svelte";
	import WaveSurfer from "wavesurfer.js";
	import { io, Socket } from "socket.io-client";
	import { writable } from "svelte/store";
	import type { Writable } from "svelte/store";
	
	let wavesurfer: WaveSurfer;
	const socket: Socket = io("http://localhost:3000"); // Ensure your server is running on this port
	
	const currentTime: Writable<number> = writable(0);
	const duration: Writable<number> = writable(0);
	let audioBufferList: ArrayBuffer[] = [];
	let formattedCurrentTime = "00:00:00";
	let formattedDuration = "00:00:00";
	
	/**
	 * Initializes WaveSurfer and socket.io connection on mount.
	 */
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
		height: 200,
	  });
	
	  wavesurfer.on("audioprocess", () => {
		const current = wavesurfer.getCurrentTime();
		currentTime.set(current);
		formattedCurrentTime = formatTime(current);
	  });
	
	  wavesurfer.on("ready", () => {
		const dur = wavesurfer.getDuration();
		duration.set(dur);
		formattedDuration = formatTime(dur);
	  });
	
	  socket.on("connect", () => {
		console.log("Connected to server");
		socket.emit("request-audio");
	  });
	
	  socket.on("disconnect", () => {
		console.log("Disconnected from server");
	  });
	
	  socket.on("audio-chunk", async (chunk: ArrayBuffer) => {
		console.log("Received audio chunk:", chunk);
		audioBufferList.push(chunk);
		const audioBlob: Blob = new Blob(audioBufferList, { type: "audio/webm" });
	
		wavesurfer.empty();
		wavesurfer.loadBlob(audioBlob);  // Load the Blob data
	  });
	
	  socket.on("audio-end", () => {
		console.log("Finished receiving audio");
	  });
	});
	
	/**
	 * Toggles play and pause state of WaveSurfer.
	 */
	function togglePlay(): void {
	  wavesurfer.playPause();
	}
	
	/**
	 * Seeks to the clicked position on the waveform.
	 * @param event - The mouse event from clicking on the waveform.
	 */
	function seek(event: MouseEvent): void {
	  const target: HTMLElement | null = event.target as HTMLElement;
	  if (target) {
		const progress: number = event.offsetX / target.clientWidth;
		wavesurfer.seekTo(progress);
	  }
	}
	
	/**
	 * Zooms the waveform based on the input range value.
	 * @param event - The input event from the zoom range slider.
	 */
	function zoom(event: Event): void {
	  const value: number = (event.target as HTMLInputElement).valueAsNumber;
	  wavesurfer.zoom(value);
	}
	
	/**
	 * Handles keyboard events for seeking.
	 * @param event - The keyboard event.
	 */
	function handleKey(event: KeyboardEvent): void {
	  if (event.key === "Enter" || event.key === " ") {
		const target: HTMLElement | null = event.target as HTMLElement;
		if (target) {
		  const progress: number = target.clientWidth / 2;
		  wavesurfer.seekTo(progress);
		}
	  }
	}
	
	/**
	 * Formats time in seconds to HH:MM:SS format.
	 * @param time - Time in seconds.
	 * @returns Formatted time string.
	 */
	function formatTime(time: number): string {
	  const hours: number = Math.floor(time / 3600);
	  const minutes: number = Math.floor((time % 3600) / 60);
	  const seconds: number = Math.floor(time % 60);
	  return `${hours.toString().padStart(2, "0")}:${minutes
		.toString()
		.padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
	}
</script>

<!--
@component
WaveSurfer Component
This component initializes WaveSurfer and manages audio streaming via socket.io.
Provides controls for playing, pausing, seeking, and zooming the audio waveform.
-->

<div id="waveform" role="button" tabindex="0" on:click={seek} on:keydown={handleKey}></div>

<div class="controls">
	<label>
		Zoom: <input type="range" min="1" max="1000" value="100" on:input={zoom} />
	</label>

	<label><input type="checkbox" checked value="autoCenter" /> Auto center</label>

	<div style="margin: 1em 0 2em;">
		<button id="play" on:click={togglePlay}>Play/Pause</button>
		<button id="backward">Backward 5s</button>
		<button id="forward">Forward 5s</button>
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

<div id="waveform" role="button" tabindex="0" on:click={seek} on:keydown={handleKey}></div>

<div class="controls">
    <label>
        Zoom: <input type="range" min="1" max="1000" value="100" on:input={zoom}>
    </label>

    <label><input type="checkbox" checked value="autoCenter" /> Auto center</label>

    <div style="margin: 1em 0 2em;">
        <button id="play">Play/Pause</button>
        <button id="backward">Backward 5s</button>
        <button id="forward">Forward 5s</button>
    </div>
</div>

<div class="timestamp">
    <span>{formatTime($currentTime)} / {formatTime($duration)}</span>
</div>
