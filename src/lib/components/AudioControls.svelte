<script lang="ts">
  import Play from "lucide-svelte/icons/play";
  import Pause from "lucide-svelte/icons/pause";

  import { Button } from "$lib/components/ui/button/index.js";

  import { onMount } from 'svelte';
  import { writable } from 'svelte/store';

  let audioElement: HTMLAudioElement;
  let playButton: HTMLButtonElement;
  let pauseButton: HTMLButtonElement;
  let volumeControl: HTMLInputElement;
  let audioContext: AudioContext;
  let gainNode: GainNode;
  let inputTime: number = 0;

  onMount(() => {
      if (typeof window !== 'undefined') {
          // AudioContext initialisieren
          audioContext = new AudioContext();

          // Audio-Elemente und -Steuerelemente abrufen
          audioElement = document.querySelector('audio') as HTMLAudioElement;
          playButton = document.querySelector('.controls-play') as HTMLButtonElement;
          pauseButton = document.querySelector('.controls-pause') as HTMLButtonElement;
          volumeControl = document.querySelector('.control-volume') as HTMLInputElement;

          // Audio track laden
          const track = audioContext.createMediaElementSource(audioElement);

          // Gain Node erstellen
          gainNode = audioContext.createGain();

          // Audio graph verbinden
          track.connect(gainNode).connect(audioContext.destination);

          // PlayButton Event Listener
          playButton.addEventListener('click', function() {
              if (audioContext.state === 'suspended') {
                  audioContext.resume();
              }

              if (audioElement.paused) {
                  audioElement.play();
                  playButton.dataset.playing = 'true';
                  pauseButton.dataset.playing = 'false';
              } else {
                  audioElement.pause();
                  playButton.dataset.playing = 'false';
                  pauseButton.dataset.playing = 'true';
              }

              const state = this.getAttribute('aria-checked') === "true";
              this.setAttribute('aria-checked', state ? "false" : "true");
          }, false);

          // PauseButton Event Listener
          pauseButton.addEventListener('click', function() {
              if (audioContext.state === 'suspended') {
                  audioContext.resume();
              }

              if (!audioElement.paused) {
                  audioElement.pause();
                  playButton.dataset.playing = 'false';
                  pauseButton.dataset.playing = 'true';
              }

              const state = this.getAttribute('aria-checked') === "true";
              this.setAttribute('aria-checked', state ? "false" : "true");
          }, false);

          // Wenn das Audio endet
          audioElement.addEventListener('ended', () => {
              playButton.dataset.playing = 'false';
              playButton.setAttribute("aria-checked", "false");
              pauseButton.dataset.playing = 'false';
              pauseButton.setAttribute("aria-checked", "true");
          }, false);

          // Lautstärkeregelung
          volumeControl.addEventListener('input', function() {
              gainNode.gain.value = parseFloat(this.value);
          }, false);
      }
  });

  function playFromTimestamp(timestamp: number) {
      if (audioElement) {
          audioElement.currentTime = timestamp;
          audioElement.play();
      }
  }
</script>

<div>
  <audio src="https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3" crossorigin="anonymous"></audio>

  <Button data-playing="false" class="controls-play" role="switch" aria-checked="false" variant="outline" size="icon">
      <Play/>
  </Button>

  <Button data-playing="true" class="controls-pause" role="switch" aria-checked="true" variant="outline" size="icon">
      <Pause/>
  </Button>

  <input type="range" id="volume" class="control-volume" min="0"
  max="2" value="1" list="gain-vals" step="0.01" data-action="volume" />

  <div>
      <input type="number" bind:value={inputTime} min="0" placeholder="Zeit in Sekunden angeben" />
      <button on:click={() => playFromTimestamp(inputTime)}>Abspielen ab Sekundenangabe</button>
  </div>
</div>
