<script lang="ts">
	import { onMount } from 'svelte';
	import WaveSurfer from 'wavesurfer.js';
	import { io } from 'socket.io-client';
	import { writable } from 'svelte/store';
  
	let wavesurfer: WaveSurfer;
	const socket = io('http://localhost:3000'); // Ensure your server is running on this port
  
	const currentTime = writable(0);
	const duration = writable(0);
	let audioBufferList: ArrayBuffer[] = [];
  
	onMount((): void => {
	  wavesurfer = WaveSurfer.create({
		container: '#waveform',
		waveColor: 'rgb(200, 0, 200)',
		progressColor: 'rgb(100, 0, 100)',
		cursorColor: '#ddd5e9',
		cursorWidth: 2,
		barWidth: 2,
		barGap: 1,
		barRadius: 2,
		minPxPerSec: 100,
		dragToSeek: true,
		height: 200
	  });
  
	  wavesurfer.on('audioprocess', () => {
		currentTime.set(wavesurfer.getCurrentTime());
	  });
  
	  wavesurfer.on('ready', () => {
		duration.set(wavesurfer.getDuration());
	  });
  
	  socket.on('connect', () => {
		console.log('Connected to server');
		socket.emit('request-audio');
	  });
  
	  socket.on('disconnect', () => {
		console.log('Disconnected from server');
	  });
  
	  socket.on('audio-chunk', async (chunk: ArrayBuffer) => {
		console.log('Received audio chunk:', chunk);
		audioBufferList.push(chunk);
		const audioBlob = new Blob(audioBufferList, { type: 'audio/webm' });
  
		wavesurfer.empty();
		wavesurfer.loadBlob(audioBlob);  // Load the Blob data
	  });
  
	  socket.on('audio-end', () => {
		console.log('Finished receiving audio');
	  });
	});
  
	function togglePlay(): void {
	  wavesurfer.playPause();
	}
  
	function seek(event: MouseEvent): void {
	  const target = event.target as HTMLElement;
	  if (target) {
		const progress = event.offsetX / target.clientWidth;
		wavesurfer.seekTo(progress);
	  }
	}
  
	function zoom(event: Event): void {
	  const value = (event.target as HTMLInputElement).valueAsNumber;
	  wavesurfer.zoom(value);
	}
  
	function handleKey(event: KeyboardEvent): void {
	  if (event.key === 'Enter' || event.key === ' ') {
		const target = event.target as HTMLElement;
		if (target) {
		  const progress = target.clientWidth / 2;
		  wavesurfer.seekTo(progress);
		}
	  }
	}
  
	function formatTime(time: number): string {
	  const hours = Math.floor(time / 3600);
	  const minutes = Math.floor((time % 3600) / 60);
	  const seconds = Math.floor(time % 60);
	  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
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
	  <button id="backward">Backward 5s</button>
	  <button id="forward">Forward 5s</button>
	</div>
  </div>
  
  <div class="timestamp">
	<span>{$currentTime} / {$duration}</span>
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
  