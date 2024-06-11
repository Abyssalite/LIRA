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
                socket.emit('request-next-chunk');
            }
        });

        wavesurfer.on('ready', () => {
            duration.set(wavesurfer.getDuration());
        });

        socket.on('audio-chunk', async (chunk: ArrayBuffer) => {
            console.log('Received audio chunk:', chunk);
            audioBufferList.push(chunk);
            const audioBlob = new Blob(audioBufferList, { type: 'audio/webm' });
            const audioUrl = URL.createObjectURL(audioBlob);
            const currentTimeValue = wavesurfer.getCurrentTime();
            await wavesurfer.load(audioUrl);
            // Start playback from the current time
            wavesurfer.seekTo(currentTimeValue / wavesurfer.getDuration());
        });

        wavesurfer.once('decode', () => {
            const slider = document.querySelector('input[type="range"]') as HTMLInputElement;
            slider.addEventListener('input', (e) => {
                const minPxPerSec = (e.target as HTMLInputElement).valueAsNumber;
                wavesurfer.zoom(minPxPerSec);
            });

            document.querySelectorAll('input[type="checkbox"]').forEach((input) => {
                input.addEventListener('change', (e) => {
                    wavesurfer.setOptions({
                        [input.getAttribute('value')!]: (e.target as HTMLInputElement).checked,
                    });
                });
            });

            const playButton = document.querySelector('#play') as HTMLButtonElement;
            const forwardButton = document.querySelector('#forward') as HTMLButtonElement;
            const backButton = document.querySelector('#backward') as HTMLButtonElement;

            playButton.addEventListener('click', togglePlay);

            forwardButton.addEventListener('click', () => {
                wavesurfer.skip(5);
            });

            backButton.addEventListener('click', () => {
                wavesurfer.skip(-5);
            });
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

    /**
     * Format time in hh:mm:ss.
     * @param time - Time in seconds.
     * @returns Formatted time string.
     */
     function formatTime(time: number): string {
        const hours = Math.floor(time / 3600);
        const minutes = Math.floor((time % 3600) / 60);
        const seconds = Math.floor(time % 60);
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
