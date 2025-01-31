import { assert, test } from "vitest";
import { convertAudio } from "../src/lib/audioConversion";
import * as fs from "fs";
import Ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";

// Hilfsfunktion zum Abrufen der Audiodateidetails
function getAudioDetails(
    filePath: string
): Promise<{ sample_rate: number; channels: number } | undefined> {
    return new Promise((resolve, reject) => {
        Ffmpeg.setFfmpegPath(ffmpegPath.path);
        Ffmpeg.ffprobe(filePath, (err, metadata) => {
            if (err) {
                return reject(new Error(err));
            }
            const stream = metadata.streams.find((s) => s.codec_type === "audio");
            if (!stream) {
                return reject(new Error("No audio stream found"));
            }
            const sampleRate = parseInt(stream.sample_rate, 10);
            const channels = stream.channels ?? 0; // Default to 0 if channels is undefined
            resolve({
                sample_rate: sampleRate,
                channels: channels
            });
        });
    });
}

// Test, um eine Datei zu 8000 Hz mono zu konvertieren und ihre Existenz zu überprüfen
test("Convert a file to 8000 Hz mono", async () => {
    const inPath = __dirname + "/data/CantinaBand60.wav";
    const outPath = __dirname + "/data/CantinaBand60_compressed_8000.wav";

    console.log("Input path:", inPath);
    console.log("Output path:", outPath);

    await convertAudio(inPath, 8000);

    // Überprüfen, ob die Datei existiert:
    assert(fs.existsSync(outPath), "Expected file does not exist!");
    fs.unlinkSync(outPath);
});

// Test, um zu überprüfen, ob die Datei im 8000 Hz mono-Format vorliegt
test("Check if the file is in 8000 Hz mono format", async () => {
    const outPath = __dirname + "/data/CantinaBand60compressed8000_v2.wav";

    console.log("Checking file:", outPath);

    const details = await getAudioDetails(outPath).catch((err) => {
        console.error("Error getting audio details:", err);
        return undefined;
    });

    if (details) {
        console.log("Audio details:", details);
        assert.equal(
            details.sample_rate,
            8000,
            `Expected sample rate to be 8000 Hz, but got ${details.sample_rate}`
        );
        assert.equal(details.channels, 1, `Expected 1 audio channel, but got ${details.channels}`);
    } else {
        assert.fail("Failed to retrieve audio details");
    }
});
