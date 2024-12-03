import { readFileSync, writeFileSync } from "fs";
import path from "path";
import pkg from "wavefile";
const { WaveFile } = pkg;

const waveFile = (await import("wavefile")).WaveFile;
interface SilencePeriod {
    start: number;
    end: number;
    status: string;
}

interface SilencePeriod {
    start: number;
    end: number;
    status: string;
}

interface WordPeriod {
    word?: string;
    start: number;
    end: number;
    status: string;
}
/**
 * the function analyze and integrates periods of silence from a given mono .wav audio file into an given
 * comparator.json file that describes word or sound periods.
 *
 * @param filePath the path to the MONO(!!!) .wav file, to be analyzed.
 * @param silenceThreshold the threshold below which a sample is considered silent. Default is 1000.
 * @param silenceLengthThreshold the minimum length of a silence period in seconds. Default is 3.
 * @param jsonPath the path to the comparator.json of the given .wav file.
 */
export async function insertanalyzeSilence(
    filePath: string,
    silenceThreshold: number,
    silenceLengthThreshold: number,
    jsonPath: string
): Promise<void> {
    const absoluteFilePath = path.resolve(process.cwd(), filePath);
    const absoluteJsonPath = path.resolve(process.cwd(), jsonPath);

    const fileBuffer: Buffer = readFileSync(absoluteFilePath);
    const silencePeriods = await analyzeSilenceBuffers(
        fileBuffer,
        silenceThreshold,
        silenceLengthThreshold
    );

    // read existing json file
    let comperatorData: WordPeriod[] = [];
    try {
        const jsonData = readFileSync(absoluteJsonPath, "utf-8");
        comperatorData = JSON.parse(jsonData);
    } catch (error) {
        console.error("Fehler beim Lesen der JSON-Datei: ", error);
        return;
    }

    //Insert silent periods in the correct place in the array
    const mergedData: WordPeriod[] = [];
    let silenceIndex = 0;

    comperatorData.forEach((entry) => {
        while (
            silenceIndex < silencePeriods.length &&
            silencePeriods[silenceIndex].end < entry.start
         ) {
            const silence = silencePeriods[silenceIndex];

            // Prüfe auf Überschneidungen
            if (silence.end > entry.start && silence.start < entry.end) {
                //stille überlapt teilweise mit wort
                if (silence.start < entry.start) {
                    silence.end = entry.start;
                } else if (silence.end > entry.end) {
                    silence.start = entry.end;
                } else {
                    // stille liegt vollständig in wortbereich
                    silenceIndex++;
                    continue;
                }
            }

            if (silence.end > silence.start) {
                mergedData.push(silence);
            }
            silenceIndex++;
        }
        mergedData.push(entry);
    });

    // verbleibende Stilleperioden hinzufügen
    while (silenceIndex < silencePeriods.length) {
        const silence = silencePeriods[silenceIndex];

        //letzte Konfliktprüfung
        if (!comperatorData.some((entry) =>
            silence.start < entry.end && silence.end > entry.start
        )) {
            mergedData.push(silence);
        }
        silenceIndex++;
    }
}

/**
 * Analyzes a .wav file and returns an array of silence periods.
 *
 * @remarks
 * .wav file bitrate should be around 16kbit/s  and HAS to be mono and smaller than 2GB.
 * checks the amplitude of all samples, hence the mono requirement and the low bitrate requirement.
 * if the samples exceed the silenceThreshold, the sample is considered silent.
 * If a silence period is longer than silenceLengthThreshold, it is added to the result array.
 * performance is linearly dependent on the bitrate of the .wav file.,
 * so a 16kbit/s file will be analyzed 16 times faster than a 256kbit/s file.
 *
 * @param filePath the path to the MONO(!!!) .wav file, to be analyzed
 * @param silenceThreshold the threshold below which a sample is considered silent. Default is 1000.
 * @param silenceLengthThreshold the minimum length of a silence period in seconds. Default is 3.
 * @returns SilencePeriod[] an array of silence periods,
 *  where each silence period is an object with a start and stop time
 */

function analyzeSilenceBuffers(
    fileBuffer: Buffer,
    silenceThreshold: number,
    silenceLengthThreshold: number
): Promise<SilencePeriod[]> {
    const wav = new WaveFile(fileBuffer); // WaveFile als Konstruktor verwenden
    const silencePeriods: SilencePeriod[] = [];

    const sampleRate: number = (wav.fmt as { sampleRate: number }).sampleRate;
    const byteRate: number = (wav as unknown as { byteRate: number }).byteRate;

    let isSilent = false;
    let silenceStart: number | null = null;

    const numChannels = (wav.fmt as { numChannels: number }).numChannels;
    if (numChannels === 2) {
        throw new Error("Stereo files are not supported");
    }

    // iterator over all samples in the wav file
    wav.getSamples(false, Int16Array).forEach((sample, i) => {
        sample = Math.abs(sample);
        // calculate timestamp of the current sample
        const currentTime: number = i / sampleRate;
        // check if sample is below the silence threshold
        if (!isSilent && sample <= silenceThreshold) {
            isSilent = true;
            silenceStart = currentTime;
            // check if the silence period is longer than 1 second
        } else if (isSilent && sample > silenceThreshold) {
            isSilent = false;
            if (silenceStart !== null && currentTime - silenceStart >= silenceLengthThreshold) {
                silencePeriods.push({ start: silenceStart, end: currentTime, status: "silence" });
            }
            silenceStart = null;
        }
    });

    // if the file ends in silence, add the silence period to the result array
    if (isSilent && silenceStart !== null) {
        const finalTime: number = wav.chunkSize / byteRate;
        if (finalTime - silenceStart >= 1) {
            silencePeriods.push({ start: silenceStart, end: finalTime, status: "silence" });
        }
    }

    return Promise.resolve(silencePeriods);
}
