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
    export let data;
    console.log(data.project.files[data.files]);

    import TextView from "$lib/components/TextView.svelte";
    import AudioVisualizer from "$lib/components/AudioVisualizer.svelte";
    import Heatmap from "$lib/components/Heatmap.svelte";
</script>

<AudioVisualizer />
<Heatmap />
<TextView />

<!-- <h2>{data.audio.title}</h2>
<div>{data.audio.description}</div> -->
