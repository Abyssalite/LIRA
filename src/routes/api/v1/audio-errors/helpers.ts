import { AudioContext } from "node-web-audio-api";

export async function processFile(arrayBuffer: ArrayBuffer) {
    const audioContext = new AudioContext();
    return await audioContext.decodeAudioData(arrayBuffer);
}

export interface AudioRange {
    startTime: number; // milliseconds
    endTime: number; // milliseconds
    value?: number;
}

export function detectArtifacts(
    audioBuffer: AudioBuffer,
    threshold = 0.6, // Increased threshold for more significant changes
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
                value: range
            });
            artifactStart = null;
        }
    }

    // Merge close ranges before returning
    return mergeCloseRanges(artifacts);
}

export function mergeCloseRanges(ranges: AudioRange[], maxGapMs: number = 500): AudioRange[] {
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
                endTime: Math.max(currentRange.endTime, nextRange.endTime)
            };
        } else {
            mergedRanges.push(currentRange);
            currentRange = nextRange;
        }
    }

    mergedRanges.push(currentRange);
    return mergedRanges;
}
