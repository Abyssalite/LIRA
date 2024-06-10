<script lang="ts">
    import { onMount } from 'svelte';
    import WaveSurfer from 'wavesurfer.js';
    import { io } from 'socket.io-client';
    import { writable } from 'svelte/store';
  
    let wavesurfer: WaveSurfer;
    const socket = io('http://localhost:3000'); // Ensure your server is running on this port
  
    const currentTime = writable(0);
    const duration = writable(0);
    let chunks: string[] = [];
    let currentChunkIndex = 0;
  
    /**
     * Initialize WaveSurfer and Socket.io on component mount.
     */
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
        if (wavesurfer.getCurrentTime() >= wavesurfer.getDuration() - 5) {
          if (currentChunkIndex < chunks.length - 1) {
            currentChunkIndex++;
            wavesurfer.load(chunks[currentChunkIndex]);
            wavesurfer.play();
          } else {
            console.log('Requesting next chunk...');
            socket.emit('request-next-chunk');
          }
        }
      });
  
      wavesurfer.on('ready', () => {
        duration.set(wavesurfer.getDuration());
      });
  
      socket.on('audio-chunk', (chunk: ArrayBuffer) => {
        console.log('Received audio chunk');
        const audioBlob = new Blob([chunk], { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        chunks.push(audioUrl);
        if (chunks.length === 1) {
          wavesurfer.load(audioUrl);
          wavesurfer.play();
        }
      });
    });
  
    /**
     * Play or pause the audio.
     */
    function togglePlay(): void {
      wavesurfer.playPause();
    }
  
    /**
     * Seek to a specific time in the audio.
     * @param event - The click event on the waveform.
     */
    function seek(event: MouseEvent): void {
      const target = event.target as HTMLElement;
      if (target) {
        const progress = event.offsetX / target.clientWidth;
        wavesurfer.seekTo(progress);
      }
    }
  
    /**
     * Zoom the waveform.
     * @param event - The input event from the range input.
     */
    function zoom(event: Event): void {
      const value = (event.target as HTMLInputElement).valueAsNumber;
      wavesurfer.zoom(value);
    }
  
    /**
     * Handle keyboard events for seeking.
     * @param event - The keyboard event.
     */
    function handleKey(event: KeyboardEvent): void {
      if (event.key === 'Enter' || event.key === ' ') {
        const target = event.target as HTMLElement;
        if (target) {
          const progress = target.clientWidth / 2;
          wavesurfer.seekTo(progress);
        }
      }
    }
  </script>
  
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
  </style>
  
  <div id="waveform" role="button" tabindex="0" on:click={seek} on:keydown={handleKey}></div>
  
  <div class="controls">
    <button on:click={togglePlay}>Play/Pause</button>
    <label>
      Zoom:
      <input type="range" min="50" max="200" value="100" on:input={zoom}>
    </label>
  </div>
  
  <div class="timestamp">
    <span>{$currentTime.toFixed(2)} / {$duration.toFixed(2)}</span>
  </div>
  