import type { AudioRange } from "$lib/stores/audioStore";
import { AudioContext } from "node-web-audio-api";

export async function processFile(arrayBuffer: ArrayBuffer) {
    const audioContext = new AudioContext();
    try {
        const audioData = await audioContext.decodeAudioData(arrayBuffer);
        return audioData;
    } finally {
        await audioContext.close();
    }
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
                ID: i + 1 + "_audio-errors",
                start: (artifactStart / sampleRate) * 1000 - 200,
                end: (start / sampleRate) * 1000 + 200,
                value: range,
                status: "audioErrors"
            });
            artifactStart = null;
        }
    }

    // Merge close ranges before returning
    return mergeCloseRanges(artifacts);
}

function mergeCloseRanges(ranges: AudioRange[], maxGapMs = 500): AudioRange[] {
    if (ranges.length < 2) return ranges;

    // Sort ranges by start time
    const sortedRanges = [...ranges].sort((a, b) => a.start - b.start);
    const mergedRanges: AudioRange[] = [];
    let currentRange = sortedRanges[0];

    for (let i = 1; i < sortedRanges.length; i++) {
        const nextRange = sortedRanges[i];

        // If gap between ranges is small enough, merge them
        if (nextRange.start - currentRange.end <= maxGapMs) {
            currentRange = {
                ID: currentRange.ID,
                start: currentRange.start,
                end: Math.max(currentRange.end, nextRange.end),
                status: "audioErrors"
            };
        } else {
            mergedRanges.push(currentRange);
            currentRange = nextRange;
        }
    }

    mergedRanges.push(currentRange);
    return fixTime(mergedRanges);
}

function fixTime(ranges: AudioRange[]) {
    return ranges.map((item) => ({
        ...item,
        start: Math.round((item.start / 1000) * 100) / 100,
        end: Math.round((item.end / 1000) * 100) / 100
    }));
}
