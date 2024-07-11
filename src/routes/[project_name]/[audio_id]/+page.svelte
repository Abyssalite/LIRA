<!-- HAUPTSEITE -->
<script lang="ts">
    //kit.svelte.dev/docs/load
    // export let data: {
    //     project: {
    //         project_name: string;
    //         title: string;
    //         description: string;
    //         audios: {
    //             audio_id: string;
    //             title: string;
    //             audio_src: string;
    //             description: string;
    //         }[];
    //     };
    //     audio: {
    //         audio_id: string;
    //         title: string;
    //         audio_src: string;
    //         description: string;
    //     };
    // };
    
    import { page } from "$app/stores";
    import TextView from "$lib/components/TextView.svelte";
    import AudioVisualizer from "$lib/components/AudioVisualizer.svelte";
    
    export let data;

    let audioFilePath = "/uploads" + $page.url.pathname + "/" + data.project.files[data.files][0];
  
</script>

<AudioVisualizer {audioFilePath}/>
<TextView />

<!-- <h2>{data.audio.title}</h2>
<div>{data.audio.description}</div> -->
