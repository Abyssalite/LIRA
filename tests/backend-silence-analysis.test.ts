import { expect, test } from 'vitest'
import { analyzeSilence } from '$lib/silenceAnalysis'

test('Read silence from a wave file', () => {
    const filePath = "data/compressed_test_120sec.wav";
    const silence_periods = analyzeSilence(filePath, 1000, 3);

    expect(silence_periods).toBeTruthy();
})
