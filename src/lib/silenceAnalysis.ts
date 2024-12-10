import { readFileSync, writeFileSync } from "fs";
import path from "path";
import pkg from "wavefile";
const { WaveFile } = pkg;

interface SilencePeriod {
    ID?: string;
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

/**
 * the function analyze and integrates periods of silence from a given mono
 * .wav audio file into an given comparator.json file that describes word
 * or sound periods.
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

    // analyze silent periods in the audio file
    const fileBuffer: Buffer = readFileSync(absoluteFilePath);
    const silencePeriods = await analyzeSilenceBuffers(
        fileBuffer,
        silenceThreshold,
        silenceLengthThreshold
    );

    /*
    // show data in terminal
    console.log("silence periods:", silencePeriods);
    */

    // read existing json file
    let comparatorData: WordPeriod[] = [];
    try {
        const jsonData = readFileSync(absoluteJsonPath, "utf-8");
        comparatorData = JSON.parse(jsonData) as WordPeriod[];
    } catch (error) {
        //console.error("Error reading the JSON file: ", error);
        const errorString = error as string;
        throw new Error("Error reading the JSON file: " + errorString);
        return;
    }

    // adjust silence periods
    const adjustedSilencePeriods = adjustSilencePeriods(
        silencePeriods,
        comparatorData,
        silenceLengthThreshold
    );

    //add silence id
    let id = 1;
    for (let i = 0; i < adjustedSilencePeriods.length; i++) {
        const silence = adjustedSilencePeriods[i];
        silence.ID = id + "_silence";
        id++;
    }

    /*
    // show data in terminal
    console.log("adjustedSilencePeriods periods:", adjustedSilencePeriods);
    */

    // merge adjusted silence periods into comparator data
    const mergedData = mergeSilenceWithComparator(comparatorData, adjustedSilencePeriods);

    //write merged data back to JSON file
    try {
        writeFileSync(absoluteJsonPath, JSON.stringify(mergedData, null, 2), "utf-8");
        //console.log("Merged data successfully written to the JSON file. ");
    } catch (error) {
        //console.error("Error writing to the JSON file: ", error);
        const errorString = error as string;
        throw new Error("Error writing to the JSON file" + errorString);
    }
}

/**
 * Adjusts the silence periods based on word/audio periods from the comparator JSON.
 * Trims, removes, or splits silence periods that overlap with word /audio periods.
 *
 * @param silencePeriods an array of silence periods, where each silence
 *                       period is an object with a start and stop time
 * @param comparatorData an array of wordPeriods from the comparator.json
 * @param silenceLengthThreshold the minimum length of a silence period in seconds. Default is 3.
 * @returns SilencePeriod[] an array of the adjusted silence periods that do not overlap with
 *          word periods and meet the minimum length threshold
 */
function adjustSilencePeriods(
    silencePeriods: SilencePeriod[],
    comparatorData: WordPeriod[],
    silenceLengthThreshold: number
): SilencePeriod[] {
    return silencePeriods
        .map((silence) => {
            for (const word of comparatorData) {
                //Check for overlap
                if (word.start < silence.end && word.end > silence.start) {
                    //adjust silence periods
                    if (word.start <= silence.start && word.end >= silence.end) {
                        //word covers silent completely
                        return null;
                    } else if (word.start > silence.start && word.end < silence.end) {
                        // word splitts silent
                        const firstPart = {
                            start: silence.start,
                            end: word.start,
                            status: "silence"
                        };
                        const secondPart = {
                            start: word.end,
                            end: silence.end,
                            status: "silent"
                        };

                        //only keep parts fitting in silenceLenghtThreshold
                        return [
                            ...(word.start - silence.start >= silenceLengthThreshold
                                ? [firstPart]
                                : []),
                            ...(silence.end - word.end >= silenceLengthThreshold
                                ? [secondPart]
                                : [])
                        ];
                    } else if (word.start > silence.start) {
                        // word truncates the end of the silence
                        silence.end = word.start;
                    } else if (word.end < silence.end) {
                        // word truncates the start of the silence
                        silence.start = word.end;
                    }
                }
            }
            //check if the remaining silence is long enough
            return silence.end - silence.start >= silenceLengthThreshold ? silence : null;
        })
        .flat()
        .filter((item): item is SilencePeriod => item !== null);
}

/**
 * merges an array of silence periods into an array of comparator data,
 * maintaining the correct order.
 *
 * each silence period is inserted into the comparator data only if it does not conflict
 * with a WordPeriod object marked as "missing in audio".
 *
 * @param comparatorData an array of WordPeriod objects representing the comparator data
 * @param silencePeriods an array of SilencePeriod objects representing the comparator data
 * @returns an array of WordPeriod objects that includes the comparator data
 *          and the silence periods, merged in correct order.
 */
function mergeSilenceWithComparator(
    comparatorData: WordPeriod[],
    silencePeriods: SilencePeriod[]
): WordPeriod[] {
    const mergedData: WordPeriod[] = [...comparatorData];

    silencePeriods.forEach((silence) => {
        let inserted = false;
        for (let i = 0; i < mergedData.length; i++) {
            const entry = mergedData[i];

            if (entry.status === "missing in audio") continue;

            if (silence.end <= entry.start) {
                mergedData.splice(i, 0, silence);
                inserted = true;
                break;
            }
        }

        if (!inserted) {
            mergedData.push(silence);
        }
    });

    return mergedData;
}
