<script lang="ts">
    import Play from "lucide-svelte/icons/play";
    import Pause from "lucide-svelte/icons/pause";
  
    import { writable } from "svelte/store";
    import { onMount } from "svelte";
  
    let audioElement: HTMLAudioElement;
    const isPlaying = writable(false);
  
    const AudioContext = typeof window !== 'undefined' ? (window.AudioContext || (window as any).webkitAudioContext) : null;
    let audioCtx: AudioContext | null = null;

    const playPause = () => {
        const unsubscribe = isPlaying.subscribe((value) => {
          if (!audioCtx) return;
  
          if (audioCtx.state === "suspended") {
            audioCtx.resume().catch((err) => 
            console.error("Error resuming audio context:", err)); // Handle resume errors;
          }
  
          if (value) {
            audioElement?.pause();
          } else {
            audioElement?.play().catch((err) => 
            console.error("Error playing audio:", err)); // Handle playback errors;
          }
          isPlaying.set(!value);

        })
            return unsubscribe;
        };
  
    onMount(() => {
      if (typeof window !== "undefined" && AudioContext) {
        audioElement = document.querySelector("audio") as HTMLAudioElement;
  
        audioCtx = new AudioContext();
        const track = audioCtx.createMediaElementSource(audioElement);
  
        audioElement.addEventListener("ended", () => {
          isPlaying.set(false);
        });
  
        
  
        audioElement.addEventListener("click", playPause);
      }
    });
  </script>
  
  <div>
    <audio src="https://s3-us-west-2.amazonaws.com/s.cdpn.io/858/outfoxing.mp3" crossorigin="anonymous"></audio>
  
    <button class="controls-play" on:click={playPause}>
      {#if $isPlaying}
        <Pause />
      {:else}
        <Play />
      {/if}
    </button>
  
    <input type="range" id="volume" class="control-volume" min="0" max="2" value="1" list="gain-vals" step="0.01" data-action="volume" />
  </div>