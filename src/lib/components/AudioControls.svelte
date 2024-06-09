<script lang="ts">
    import Play from "lucide-svelte/icons/play";
    import Pause from "lucide-svelte/icons/pause";
    import { Button } from "$lib/components/ui/button/index.js";


    import { onMount } from 'svelte';

let audioElement: HTMLAudioElement;
let playButton: HTMLButtonElement;
let volumeControl: HTMLInputElement;
let isPlaying = false;

// AudioContext initialisieren
const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        const audioCtx = new AudioContext();

        // Audio-Elemente und -Steuerelemente abrufen
        audioElement = document.querySelector('audio') as HTMLAudioElement;
        playButton = document.querySelector('.controls-play') as HTMLButtonElement;
        volumeControl = document.querySelector('.control-volume') as HTMLInputElement;

        // Audio track laden
        const track = audioCtx.createMediaElementSource(audioElement);

onMount(() => {
    if (typeof window !== 'undefined') {
        

        // Play/Pause-Button Event Listener
        playButton.addEventListener('click', function() {
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            if (this.dataset.playing === 'false') {
                audioElement.play();
                this.dataset.playing = 'true';
            } else if (this.dataset.playing === 'true') {
                audioElement.pause();
                this.dataset.playing = 'false';
            }

            const state = this.getAttribute('aria-checked') === "true";
            this.setAttribute('aria-checked', state ? "false" : "true");
        }, false);

        // Wenn das Audio endet
        audioElement.addEventListener('ended', () => {
            playButton.dataset.playing = 'false';
            playButton.setAttribute("aria-checked", "false");
        }, false);

        // Lautstärkeregelung
        const gainNode = audioCtx.createGain();
        volumeControl.addEventListener('input', function() {
            gainNode.gain.value = parseFloat(this.value);
        }, false);

        // Audio graph verbinden
        track.connect(gainNode).connect(audioCtx.destination);

    }
});



	function playTrack(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement; }) {
		if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            if (this.dataset.playing === 'false') {
                audioElement.play();
                this.dataset.playing = 'true';
            } else if (this.dataset.playing === 'true') {
                audioElement.pause();
                this.dataset.playing = 'false';
            }

            const state = this.getAttribute('aria-checked') === "true";
            this.setAttribute('aria-checked', state ? "false" : "true");
	}


	function pauseTrack(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement; }) {
		throw new Error("Function not implemented.");
	}
</script>


<div>
    <audio src="https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3" crossorigin="anonymous"></audio>

    <!--
    <Button data-playing="false" class="controls-play" role="switch" aria-checked="false" variant="outline" size="icon">
        <Play class="h-4 w-4" />
    </Button>
    -->

    {#if $isPlaying === false}
        <button class="controls-play" on:click={playTrack}>
            <Play />
        </button>
    {:else if $isPlaying === true}
        <button class="controls-play" on:click={pauseTrack}>
            <Pause />
        </button>
    {/if}

    <input type="range" id="volume" class="control-volume" min="0"
    max="2" value="1" list="gain-vals" step="0.01" data-action="volume" />
    
</div>