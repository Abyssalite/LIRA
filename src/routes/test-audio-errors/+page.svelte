<script lang="ts">
    let file: HTMLInputElement;
    let currentArtifactIndex = $state(0);
    let audioContext: AudioContext = $state(null);
    let audioSource: AudioBufferSourceNode | null = $state(null);
    let detectedRanges: AudioRange[] = $state([]);
    let audioBuffer: AudioBuffer;

    async function handleFile() {
        if (file && file.files && file.files[0]) {
            const audioBuffer = await processFile(file.files[0]);
            analyzeAudio(audioBuffer);
        }
    }

    async function processFile(file: File) {
        const arrayBuffer = await file.arrayBuffer();
        audioContext = new AudioContext();
        return await audioContext.decodeAudioData(arrayBuffer);
    }

    interface AudioRange {
        startTime: number; // milliseconds
        endTime: number; // milliseconds
        type: "artifact";
        value?: number;
    }

    function detectArtifacts(
        audioBuffer: AudioBuffer,
        threshold = 0.7, // Increased threshold for more significant changes
        frameSize = 1024 // Larger frame for better analysis
    ): AudioRange[] {
        const channelData = audioBuffer.getChannelData(0);
        const sampleRate = audioBuffer.sampleRate;
        const frames = Math.floor(channelData.length / frameSize);

        const artifacts: AudioRange[] = [];
        let artifactStart: number | null = null;

        for (let i = 0; i < frames; i++) {
            const start = i * frameSize;
            const frame = channelData.slice(start, start + frameSize);

            // Check for digital artifacts:
            // 1. Sudden extreme amplitude changes
            // 2. Repeated identical values (digital clipping)
            // 3. DC offset shifts
            let hasArtifact = false;
            const maxValue = Math.max(...frame);
            const minValue = Math.min(...frame);
            const range = maxValue - minValue;
            const mean = frame.reduce((a, b) => a + b) / frame.length;

            // Detect if:
            // - Extreme amplitude range
            // - Sudden DC offset
            // - Digital clipping (many identical samples)
            if (
                range > threshold || // Sudden extreme changes
                Math.abs(mean) > 0.3 || // DC offset
                new Set(frame).size < frame.length * 0.1 // Digital clipping
            ) {
                hasArtifact = true;
            }

            // Handle artifact detection
            if (hasArtifact && artifactStart === null) {
                artifactStart = start;
            } else if (!hasArtifact && artifactStart !== null) {
                artifacts.push({
                    startTime: (artifactStart / sampleRate) * 1000 - 200,
                    endTime: (start / sampleRate) * 1000 + 200,
                    type: "artifact",
                    value: range
                });
                artifactStart = null;
            }
        }

        // Merge close ranges before returning
        return mergeCloseRanges(artifacts);
    }

    import Meyda from "meyda";

    function detectBackgroundNoise(
        audioBuffer: AudioBuffer,
        noiseThreshold = 0.2,
        frameSize = 2048 // Larger frame for better spectral analysis
    ): AudioRange[] {
        const channelData = audioBuffer.getChannelData(0);
        const sampleRate = audioBuffer.sampleRate;
        const frames = Math.floor(channelData.length / frameSize);

        const ranges: AudioRange[] = [];
        let rangeStart: number | null = null;

        for (let i = 0; i < frames; i++) {
            const start = i * frameSize;
            const frame = channelData.slice(start, start + frameSize);

            // Extract multiple features for better noise detection
            const features = Meyda.extract(
                [
                    "spectralFlatness", // High for noise-like sounds
                    "spectralRolloff", // High for high-frequency content
                    "zcr", // High for noisy signals
                    "spectralSpread" // Wide for noise, narrow for tonal sounds
                ],
                frame
            );

            const isNoise =
                features &&
                features.spectralFlatness !== undefined &&
                features.spectralFlatness > noiseThreshold &&
                features.spectralRolloff !== undefined &&
                features.spectralRolloff > sampleRate * 0.7 &&
                features.zcr !== undefined &&
                features.zcr > sampleRate * 0.2 &&
                features.spectralSpread !== undefined &&
                features.spectralSpread > 2000;

            if (isNoise && rangeStart === null) {
                rangeStart = start;
            } else if (!isNoise && rangeStart !== null) {
                ranges.push({
                    startTime: (rangeStart / sampleRate) * 1000 - 200,
                    endTime: (start / sampleRate) * 1000 + 200,
                    type: "noise"
                });
                rangeStart = null;
            }
        }

        // Merge close ranges before returning
        return mergeCloseRanges(ranges);
    }

    function mergeCloseRanges(ranges: AudioRange[], maxGapMs: number = 500): AudioRange[] {
        if (ranges.length < 2) return ranges;

        // Sort ranges by start time
        const sortedRanges = [...ranges].sort((a, b) => a.startTime - b.startTime);
        const mergedRanges: AudioRange[] = [];
        let currentRange = sortedRanges[0];

        for (let i = 1; i < sortedRanges.length; i++) {
            const nextRange = sortedRanges[i];

            // If gap between ranges is small enough, merge them
            if (nextRange.startTime - currentRange.endTime <= maxGapMs) {
                currentRange = {
                    startTime: currentRange.startTime,
                    endTime: Math.max(currentRange.endTime, nextRange.endTime),
                    type: currentRange.type
                };
            } else {
                mergedRanges.push(currentRange);
                currentRange = nextRange;
            }
        }

        mergedRanges.push(currentRange);
        return mergedRanges;
    }

    function playCurrentArtifact() {
        if (!audioContext || !detectedRanges.length) return;

        const range = detectedRanges[currentArtifactIndex];
        const startSample = Math.floor((range.startTime * audioContext.sampleRate) / 1000);
        const endSample = Math.floor((range.endTime * audioContext.sampleRate) / 1000);

        // Stop current playback if any
        if (audioSource) {
            audioSource.stop();
        }

        audioSource = audioContext.createBufferSource();
        audioSource.buffer = audioBuffer;
        audioSource.connect(audioContext.destination);

        // Play the current artifact segment
        audioSource.start(
            0,
            startSample / audioContext.sampleRate,
            (endSample - startSample) / audioContext.sampleRate
        );
    }

    function nextArtifact() {
        if (currentArtifactIndex < detectedRanges.length - 1) {
            currentArtifactIndex++;
            playCurrentArtifact();
        }
    }

    function previousArtifact() {
        if (currentArtifactIndex > 0) {
            currentArtifactIndex--;
            playCurrentArtifact();
        }
    }

    function replayCurrentArtifact() {
        playCurrentArtifact();
    }

    // Usage example:
    function analyzeAudio(_audioBuffer: AudioBuffer) {
        const artifactRanges = detectArtifacts(_audioBuffer);
        const noiseRanges = []; //detectBackgroundNoise(_audioBuffer);

        audioBuffer = _audioBuffer;
        detectedRanges = [...artifactRanges, ...noiseRanges];

        console.log("Artifacts detected in these ranges:");
        artifactRanges.forEach((range) => {
            console.log(
                `${range.startTime.toFixed(2)}ms - ${range.endTime.toFixed(2)}ms - ${range.value}`
            );
        });

        console.log("Noise detected in these ranges:");
        noiseRanges.forEach((range) => {
            console.log(`${range.startTime.toFixed(2)}ms - ${range.endTime.toFixed(2)}ms`);
        });
    }
</script>

<input type="file" accept="audio/wav" bind:this={file} />
<button onclick={handleFile}>Analyse starten</button>

<!-- Add this to the template -->
<div class="controls">
    <button onclick={previousArtifact} disabled={currentArtifactIndex === 0}> Previous </button>

    <button onclick={replayCurrentArtifact}> Replay </button>

    <button onclick={nextArtifact} disabled={currentArtifactIndex === detectedRanges.length - 1}>
        Next
    </button>

    <div class="info">
        Artifact {currentArtifactIndex + 1} of {detectedRanges.length}
        <br />
        {#if detectedRanges[currentArtifactIndex]}
            Score: {detectedRanges[currentArtifactIndex].value}

            Time: {detectedRanges[currentArtifactIndex].startTime.toFixed(2)}ms -
            {detectedRanges[currentArtifactIndex].endTime.toFixed(2)}ms
        {/if}
    </div>
</div>

<style>
    .controls {
        display: flex;
        gap: 1rem;
        align-items: center;
        margin: 1rem 0;
    }

    button {
        padding: 0.5rem 1rem;
        cursor: pointer;
    }

    button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .info {
        margin-left: 1rem;
    }
</style>
