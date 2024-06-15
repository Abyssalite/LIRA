<!-- HAUPTSEITE -->
<script lang="ts">
    //kit.svelte.dev/docs/load
    export let data: {
        project: {
            project_name: string;
            title: string;
            description: string;
            audios: {
                audio_id: string;
                title: string;
                audio_src: string;
                description: string;
            }[];
        };
        audio: {
            audio_id: string;
            title: string;
            audio_src: string;
            description: string;
        };
    };

    import TextView from "$lib/components/TextView.svelte";
    import AudioVisualizer from "$lib/components/AudioVisualizer.svelte";
</script>

<h1 class="text-xl">Willkommen!!</h1>

<AudioVisualizer />
<TextView />

<h2>{data.audio.title}</h2>
<audio controls>
    <source src={data.audio.audio_src} type="audio/mpeg" />
    Your browser does not support the audio element.
</audio>
<div>{data.audio.description}</div>
