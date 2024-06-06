<script lang="ts">
  import { onMount } from 'svelte';
  import ChevronRight from 'lucide-svelte/icons/chevron-right'
  import Camera from 'lucide-svelte/icons/camera';

  // Declaration of variables for audio context, analyser node, canvas elements, etc.
  let audioContext: AudioContext;
  let analyser: AnalyserNode;
  let canvas: HTMLCanvasElement;
  let canvasCtx: CanvasRenderingContext2D;
  let fileInput: HTMLInputElement;
  let animationFrameId: number;
  let source: AudioBufferSourceNode | null = null;
  let startTime: number;
  let duration: number;
  let displayDuration = 10; // Display duration in seconds, can be adjusted for horizontal zoom
  let rawData: Float32Array;
  let zoomFactor = 8; // Zoom factor for vertical stretching of the curve
  let currentTime: number = 0; // Current playback time
  let updateInterval = 100; // Update interval in milliseconds
  let intervalId: number; // ID for the update interval

  // Cache for the waveform data
  let cachedWaveformData: {x: number, y: number}[] | null = null;

  /**
   * Initialize the audio context and analyser node, and start processing the audio file.
   * This function reads the audio file, decodes it, and sets up the audio buffer source.
   * @param file - The audio file to be visualized.
   */
  async function initAudio(file: File): Promise<void> {
    const reader = new FileReader(); // Create a FileReader to read the file
    reader.onload = async function(event) {
      const audioData = event.target?.result; // Get the audio data from the file
      if (audioData instanceof ArrayBuffer) {
        // Check if the data is an ArrayBuffer
        const buffer = await audioContext.decodeAudioData(audioData); // Decode the audio data
        source = audioContext.createBufferSource(); // Create a new audio buffer source node
        source.buffer = buffer; // Set the buffer to the decoded audio data
        source.connect(analyser); // Connect the source to the analyser node
        analyser.connect(audioContext.destination); // Connect the analyser to the audio context destination
        duration = buffer.duration; // Get the duration of the audio buffer
        rawData = buffer.getChannelData(0); // Get the audio data for the first channel
        startTime = audioContext.currentTime; // Get the current time of the audio context
        source.start(0); // Start playing the audio source
        draw(); // Call the draw function to start visualizing the audio
      }
    };
    reader.readAsArrayBuffer(file); // Read the file as an ArrayBuffer
  }

  /**
   * Draw the audio waveform on the canvas for the current display window.
   * This function is called repeatedly to update the canvas with the current audio data.
   */
  function draw(): void {
    currentTime = audioContext.currentTime - startTime; // Calculate the current playback time
    const displayStartTime = Math.max(0, currentTime - displayDuration / 2); // Calculate the start time for the display window
    const displayEndTime = displayStartTime + displayDuration; // Calculate the end time for the display window
    const displayStartSample = Math.floor((displayStartTime / duration) * rawData.length); // Calculate the start sample for the display window
    const displayEndSample = Math.min(Math.floor((displayEndTime / duration) * rawData.length), rawData.length); // Calculate the end sample for the display window
    const step = Math.ceil((displayEndSample - displayStartSample) / canvas.width); // Calculate the number of samples per pixel based on the display duration
    const amp = canvas.height / 1.5; // Set the amplification factor for the waveform

    // Check if the waveform data is cached
    if (!cachedWaveformData) {
      cachedWaveformData = [];
      for (let i = 0; i < canvas.width; i++) {
        const sampleStart = displayStartSample + i * step; // Calculate the start sample for the current pixel
        const sampleEnd = Math.min(sampleStart + step, displayEndSample); // Calculate the end sample for the current pixel
        const min = Math.min(...rawData.slice(sampleStart, sampleEnd)); // Calculate the minimum value for the current pixel
        const max = Math.max(...rawData.slice(sampleStart, sampleEnd)); // Calculate the maximum value for the current pixel
        const y = amp - ((min + max) * amp * zoomFactor) / 2; // Calculate the y-coordinate for the current pixel
        cachedWaveformData.push({ x: i, y });
      }
    }

    // Clear the canvas
    canvasCtx.fillStyle = 'rgb(200, 200, 200)';
    canvasCtx.fillRect(0, 0, canvas.width, canvas.height);

    canvasCtx.lineWidth = 2 // Set the line width for the waveform
    canvasCtx.strokeStyle = 'rgb(0, 0, 0)'; // Set the stroke color for the waveform

    // Begin path for drawing waveform
    canvasCtx.beginPath();
    for (let i = 0; i < cachedWaveformData.length; i++) {
      const { x, y } = cachedWaveformData[i];
      if (i === 0) {
        canvasCtx.moveTo(x, y); // Move to the starting point for the first pixel
      } else {
        canvasCtx.lineTo(x, y); // Draw a line to the current pixel
      }
    }
    canvasCtx.stroke(); // Stroke the path to draw the waveform

    // Draw the cursor
    const position = ((currentTime - displayStartTime) / displayDuration) * canvas.width; // Calculate the position of the cursor
    canvasCtx.strokeStyle = 'red'; // Set the stroke color for the cursor
    canvasCtx.lineWidth = 2; // Set the line width for the cursor
    canvasCtx.beginPath(); // Begin path for drawing the cursor
    canvasCtx.moveTo(position, 0); // Move to the top of the canvas at the cursor position
    canvasCtx.lineTo(position, canvas.height); // Draw a line to the bottom of the canvas at the cursor position
    canvasCtx.stroke(); // Stroke the path to draw the cursor

    // Draw the current time and duration
    drawTime();
  }

  /**
   * Draw the current playback time and total duration on the canvas.
   */
  function drawTime(): void {
    canvasCtx.fillStyle = 'black';
    canvasCtx.font = '14px Arial';
    const currentTimeText = formatTime(currentTime);
    const durationText = formatTime(duration);
    canvasCtx.fillText(`Time: ${currentTimeText} / ${durationText}`, 10, 20);
  }

  /**
   * Format a time value in seconds to a string in the format mm:ss.
   * @param time - The time value in seconds.
   * @returns The formatted time string.
   */
  function formatTime(time: number): string {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  /**
   * Change the zoom factor for vertical stretching of the curve.
   * This function allows the user to zoom in and out on the waveform.
   * @param factor - The new zoom factor.
   */
  function changeZoom(factor: number): void {
    zoomFactor = factor; // Set the new zoom factor
    cachedWaveformData = null; // Invalidate the cache
  }

  /**
   * Change the display duration for horizontal zoom of the waveform.
   * This function allows the user to zoom in and out on the waveform horizontally.
   * @param duration - The new display duration in seconds.
   */
  function changeDisplayDuration(duration: number): void {
    displayDuration = duration; // Set the new display duration
    cachedWaveformData = null; // Invalidate the cache
  }

  /**
   * Change the update interval for drawing the waveform.
   * This function allows the user to adjust the update interval.
   * @param interval - The new update interval in milliseconds.
   */
  function changeUpdateInterval(interval: number): void {
    clearInterval(intervalId); // Clear the existing interval
    updateInterval = interval; // Set the new update interval
    intervalId = setInterval(draw, updateInterval); // Set a new interval for drawing the waveform
  }

  onMount(() => {
    // Initialize the audio context and analyser node when the component is mounted
    audioContext = new AudioContext();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 4096;

    canvasCtx = canvas.getContext('2d')!; // Get the 2D rendering context for the canvas

    // Set the initial interval for drawing the waveform
    intervalId = setInterval(draw, updateInterval);

    // Clean up interval and animation frame when the component is destroyed
    return () => {
        clearInterval(intervalId); // Clear the update interval
        cancelAnimationFrame(animationFrameId); // Cancel the animation frame
      };
    });
  </script>
  
  <!--
  @component
  This component visualizes the audio waveform of a file using the Web Audio API.
  -->
  
  <input bind:this={fileInput} type="file" accept="audio/*" on:change={() => {
    if (fileInput.files && fileInput.files.length > 0) {
      initAudio(fileInput.files[0]); // Initialize the audio when a file is selected
    }
  }} />
  <canvas bind:this={canvas} width="800" height="400"></canvas>
  
  <div>
    <button on:click={() => changeZoom(8)}>8x Zoom</button>
    <button on:click={() => changeZoom(16)}>16x Zoom</button>
    <button on:click={() => changeZoom(32)}>32x Zoom</button>
    <button on:click={() => changeDisplayDuration(5)}>5s</button>
    <button on:click={() => changeDisplayDuration(10)}>10s</button>
    <button on:click={() => changeDisplayDuration(30)}>30s</button>
    <button on:click={() => changeDisplayDuration(60)}>60s</button>
    <button on:click={() => changeDisplayDuration(300)}>5m</button>
    <button on:click={() => changeUpdateInterval(50)}>50ms Update Interval</button>
    <button on:click={() => changeUpdateInterval(100)}>100ms Update Interval</button>
    <button on:click={() => changeUpdateInterval(200)}>200ms Update Interval</button>
    <button on:click={() => changeUpdateInterval(500)}>500ms Update Interval</button>
    <button on:click={() => changeUpdateInterval(1000)}>1000ms Update Interval</button>
    <button on:click={() => changeUpdateInterval(2000)}>2000ms Update Interval</button>
  </div>
  
  <style>
    canvas {
      width: 100%;
      height: auto;
      border: 1px solid black; /* Add a border to the canvas */
    }
  </style>
  