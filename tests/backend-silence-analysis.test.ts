import { assert, test } from "vitest";
import { analyzeSilence } from "$lib/silenceAnalysis";
interface SilencePeriod {
    start: number;
    end: number;
    status: string;
}
async function silencePeriodsAssertions(
    silencePeriods: Promise<SilencePeriod[]>,
    silenceLengthThreshold: number
): Promise<void> {
    const value = await silencePeriods;
    // Expect at least three silences here
    // assert(value.length > 3);
    value.forEach((silence: { start: number; end: number, status: string }) => {
        // Expect all silences to occur inside the wave file (between 0 and 120 seconds)
        assert(silence.start >= 0 && silence.start <= 120, "Silence occurs outside wave file.");
        assert(silence.end >= 0 && silence.end <= 120, "Silence occurs outside wave file.");
        // Expect all silences to at least 3 seconds length.
        assert(silence.end - silence.start >= silenceLengthThreshold);
    });
}

test("always true", () => {
    assert(true);
});
test("Read silence from a wave file at default parameters", async () => {
    const filePath = __dirname + "/data/compressed_test_120sec.wav";
    const silenceLengthThreshold = 3;
    const silencePeriodPromise: Promise<SilencePeriod[]> = analyzeSilence(
        filePath,
        1000,
        silenceLengthThreshold
    );

    await silencePeriodsAssertions(silencePeriodPromise, silenceLengthThreshold);
});

test("Read shorter silences from a wave file, changed parameters", async () => {
    const filePath = __dirname + "/data/compressed_test_120sec.wav";
    const silenceLengthThreshold = 1.5;
    const silencePeriodPromise: Promise<SilencePeriod[]> = analyzeSilence(
        filePath,
        3000,
        silenceLengthThreshold
    );

    await silencePeriodsAssertions(silencePeriodPromise, silenceLengthThreshold);
});

test("Attempt to read silences of length 0", async () => {
    const filePath = __dirname + "/data/compressed_test_120sec.wav";
    const silenceLengthThreshold = 1;
    const silencePeriodPromise: Promise<SilencePeriod[]> = analyzeSilence(
        filePath,
        4000,
        silenceLengthThreshold
    );

    await silencePeriodsAssertions(silencePeriodPromise, silenceLengthThreshold);
});

test("Read silence at impossible threshold", async () => {
    const filePath = __dirname + "/data/compressed_test_120sec.wav";
    const silenceLengthThreshold = 3;
    const silencePeriodPromise: Promise<SilencePeriod[]> = analyzeSilence(
        filePath,
        999999,
        silenceLengthThreshold
    );

    // At this threshold, there should not be any silences.
    const value = await silencePeriodPromise;
    assert(value.length == 0);
});

test("testtest", async () => {
    const filePath = __dirname + "/data/compressed_test_120sec.wav";
    const silenceLengthThreshold = 3;
    const silencePeriodPromise: Promise<SilencePeriod[]> = analyzeSilence(
        filePath,
        1000,
        silenceLengthThreshold
    );
    console.log(await silencePeriodPromise);
    
});
