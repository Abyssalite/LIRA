<script lang="ts">
    import { onMount } from 'svelte';
    import WaveSurfer from 'wavesurfer.js';
    import { io } from 'socket.io-client';
  
    let wavesurfer: WaveSurfer;
    const socket = io('http://localhost:3000');  // Ensure your server is running on this port
  
    onMount(() => {
      wavesurfer = WaveSurfer.create({
        container: '#waveform',
        waveColor: 'violet',
        progressColor: 'purple',
        autoCenter: true,
        minPxPerSec: 100
      });
  
      socket.on('audio-chunk', (chunk: ArrayBuffer) => {
        const audioBlob = new Blob([chunk], { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        wavesurfer.load(audioUrl);
      });
    });
  </script>
  
  <div id="waveform"></div>
  