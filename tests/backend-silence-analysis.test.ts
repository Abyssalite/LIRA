import { assert, expect, test } from "vitest";
import { analyzeSilence } from "$lib/silenceAnalysis";

function silencePeriodsAssertions(
    silencePeriods: Promise<SilencePeriod>,
    silenceLengthThreshold: number
): void {
    silencePeriods.then((value) => {
        // Expect at least three silences here
        assert(value.length > 3);
        value.forEach((silence) => {
            // Expect all silences to occur inside the wave file (between 0 and 120 seconds)
            assert(silence.start >= 0 && silence.start <= 120, "Silence occurs outside wave file.");
            assert(silence.stop >= 0 && silence.stop <= 120, "Silence occurs outside wave file.");
            // Expect all silences to at least 3 seconds length.
            assert(silence.stop - silence.start >= silenceLengthThreshold);
        });
    });
}

test("Read silence from a wave file at default parameters", () => {
    const filePath = __dirname + "/data/compressed_test_120sec.wav";
    const silenceLengthThreshold = 3;
    const silencePeriodPromise: Promise<SilencePeriod[]> = analyzeSilence(
        filePath,
        1000,
        silenceLengthThreshold
    );

    silencePeriodsAssertions(silencePeriodPromise, silenceLengthThreshold);
});

test("Read shorter silences from a wave file, changed parameters", () => {
    const filePath = __dirname + "/data/compressed_test_120sec.wav";
    const silenceLengthThreshold = 1.5;
    const silencePeriodPromise: Promise<SilencePeriod[]> = analyzeSilence(
        filePath,
        3000,
        silenceLengthThreshold
    );

    silencePeriodsAssertions(silencePeriodPromise, silenceLengthThreshold);
});

test("Attempt to read silences of length 0", () => {
    const filePath = __dirname + "/data/compressed_test_120sec.wav";
    const silenceLengthThreshold = 1;
    const silencePeriodPromise: Promise<SilencePeriod[]> = analyzeSilence(
        filePath,
        4000,
        silenceLengthThreshold
    );

    silencePeriodsAssertions(silencePeriodPromise, silenceLengthThreshold);
});

test("Read silence at impossible threshold", () => {
    const filePath = __dirname + "/data/compressed_test_120sec.wav";
    const silenceLengthThreshold = 3;
    const silencePeriodPromise: Promise<SilencePeriod[]> = analyzeSilence(
        filePath,
        999999,
        silenceLengthThreshold
    );

    // At this threshold, there should not be any silences.
    silencePeriodPromise.then((value) => {
        assert(value.length == 0);
    });
});
