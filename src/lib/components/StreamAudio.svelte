<script lang="ts">
    import { onMount } from 'svelte'; // Import onMount lifecycle hook from Svelte
    import WaveSurfer from 'wavesurfer.js'; // Import WaveSurfer for audio visualization
    import { io, Socket } from 'socket.io-client'; // Import io from socket.io-client for WebSocket connections
    import type { Writable } from 'svelte/store'; // Import Writable as a type
    import { writable } from 'svelte/store'; // Import writable to create Svelte stores

    let wavesurfer: WaveSurfer; // Declare a variable for the WaveSurfer instance
    const socket: Socket = io('http://localhost:3000'); // Establish a WebSocket connection to the server

    const currentTime: Writable<number> = writable(0); // Create a writable store for the current time of the audio
    const duration: Writable<number> = writable(0); // Create a writable store for the duration of the audio
    let audioBufferList: ArrayBuffer[] = []; // Initialize an array to hold audio chunks

    /**
     * Initialize WaveSurfer and Socket.io on component mount.
     */
    onMount((): void => {
        // Create and configure the WaveSurfer instance
        wavesurfer = WaveSurfer.create({
            container: '#waveform', // Container for the waveform
            waveColor: 'rgb(200, 0, 200)', // Color of the waveform
            progressColor: 'rgb(100, 0, 100)', // Color of the progress bar
            cursorColor: '#ddd5e9', // Color of the cursor
            cursorWidth: 2, // Width of the cursor
            barWidth: 2, // Width of the bars in the waveform
            barGap: 1, // Gap between bars
            barRadius: 2, // Radius of the bars
            minPxPerSec: 100, // Minimum pixels per second for zoom
            dragToSeek: true, // Enable dragging to seek
            height: 200 // Height of the waveform
        });

        // // Update currentTime store during audio processing
        // wavesurfer.on('audioprocess', (): void => {
        //     currentTime.set(wavesurfer.getCurrentTime());
        //     // If the current time is close to the end, request the next audio chunk
        //     if (wavesurfer.getCurrentTime() >= wavesurfer.getDuration() - 5) {
        //         socket.emit('request-next-chunk');
        //     }
        // });

        // Set the duration store when the waveform is ready
        wavesurfer.on('ready', (): void => {
            duration.set(wavesurfer.getDuration());
        });

        // Handle incoming audio chunks from the server
        socket.on('audio-chunk', async (chunk: ArrayBuffer): Promise<void> => {
            console.log('Received audio chunk:', chunk); // Log the received chunk
            audioBufferList.push(chunk); // Add the chunk to the buffer list
            const audioBlob: Blob = new Blob(audioBufferList, { type: 'audio/webm' }); // Create a Blob from the buffer list
            const audioUrl: string = URL.createObjectURL(audioBlob); // Create a URL for the Blob
            const currentTimeValue: number = wavesurfer.getCurrentTime(); // Get the current playback time
            await wavesurfer.load(audioUrl); // Load the new audio data
            // Seek to the current time after loading the new data
            wavesurfer.seekTo(currentTimeValue / wavesurfer.getDuration());
        });

        // Add event listeners once the waveform is decoded
        wavesurfer.once('decode', (): void => {
            const slider: HTMLInputElement = document.querySelector('input[type="range"]') as HTMLInputElement;
            // Add input event listener to zoom the waveform
            slider.addEventListener('input', (e: Event): void => {
                const minPxPerSec: number = (e.target as HTMLInputElement).valueAsNumber;
                wavesurfer.zoom(minPxPerSec);
            });

            // Add change event listeners to update WaveSurfer options
            document.querySelectorAll('input[type="checkbox"]').forEach((input: Element): void => {
                input.addEventListener('change', (e: Event): void => {
                    const checkbox = input as HTMLInputElement;
                    wavesurfer.setOptions({
                        [checkbox.getAttribute('value')!]: checkbox.checked,
                    });
                });
            });

            // Get control buttons and add event listeners
            const playButton: HTMLButtonElement = document.querySelector('#play') as HTMLButtonElement;
            const forwardButton: HTMLButtonElement = document.querySelector('#forward') as HTMLButtonElement;
            const backButton: HTMLButtonElement = document.querySelector('#backward') as HTMLButtonElement;

            playButton.addEventListener('click', togglePlay); // Toggle play/pause on click

            forwardButton.addEventListener('click', (): void => {
                wavesurfer.skip(5); // Skip forward 5 seconds
            });

            backButton.addEventListener('click', (): void => {
                wavesurfer.skip(-5); // Skip backward 5 seconds
            });
        });
    });

    /**
     * Play or pause the audio.
     */
    function togglePlay(): void {
        wavesurfer.playPause(); // Toggle play/pause on the WaveSurfer instance
    }

    /**
     * Seek to a specific time in the audio.
     * @param event - The click event on the waveform.
     */
    function seek(event: MouseEvent): void {
        const target: HTMLElement = event.target as HTMLElement;
        if (target) {
            const progress: number = event.offsetX / target.clientWidth; // Calculate the seek position
            wavesurfer.seekTo(progress); // Seek to the calculated position
        }
    }

    /**
     * Zoom the waveform.
     * @param event - The input event from the range input.
     */
    function zoom(event: Event): void {
        const value: number = (event.target as HTMLInputElement).valueAsNumber;
        wavesurfer.zoom(value); // Zoom the waveform to the specified value
    }

    /**
     * Handle keyboard events for seeking.
     * @param event - The keyboard event.
     */
    function handleKey(event: KeyboardEvent): void {
        if (event.key === 'Enter' || event.key === ' ') {
            const target: HTMLElement = event.target as HTMLElement;
            if (target) {
                const progress: number = target.clientWidth / 2; // Calculate the middle of the target
                wavesurfer.seekTo(progress); // Seek to the middle of the waveform
            }
        }
    }

    /**
     * Format time in hh:mm:ss.
     * @param time - Time in seconds.
     * @returns Formatted time string.
     */
    function formatTime(time: number): string {
        const hours: number = Math.floor(time / 3600);
        const minutes: number = Math.floor((time % 3600) / 60);
        const seconds: number = Math.floor(time % 60);
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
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

    button {
        padding: 0.5em 1em;
        margin-right: 1em;
        font-size: 16px;
        background-color: rgb(169, 166, 166);
    }
</style>

<!-- Waveform container to visualize the audio -->
<div id="waveform" role="button" tabindex="0" on:click={seek} on:keydown={handleKey}></div>

<div class="controls">
    <!-- Zoom control for the waveform -->
    <label>
        Zoom: <input type="range" min="1" max="1000" value="100" on:input={zoom}>
    </label>

    <!-- Checkbox to enable auto centering -->
    <label><input type="checkbox" checked value="autoCenter" /> Auto center</label>

    <!-- Control buttons for playback and navigation -->
    <div style="margin: 1em 0 2em;">
        <button id="play">Play/Pause</button>
        <button id="backward">Backward 5s</button>
        <button id="forward">Forward 5s</button>
    </div>
</div>

<!-- Display the current time and duration of the audio -->
<div class="timestamp">
    <span>{formatTime($currentTime)} / {formatTime($duration)}</span>
</div>
