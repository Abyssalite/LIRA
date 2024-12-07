import { readFileSync, writeFileSync } from "fs";
import path from "path";
import pkg from "wavefile";
const { WaveFile } = pkg;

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

    // read existing json file
    let comperatorData: WordPeriod[] = [];
    try {
        const jsonData = readFileSync(absoluteJsonPath, "utf-8");
        comperatorData = JSON.parse(jsonData) as WordPeriod[];
    } catch (error) {
        console.error("Error reading the JSON file: ", error);
        return;
    }

    /*
    // merge silence periods into the comparator data
    const mergedData= mergeSilenceWithWords(comperatorData, silencePeriods, silenceLengthThreshold);
    */
    
    //Insert silent periods in the correct place in the array
    const mergedData: WordPeriod[] = [];
    let silenceIndex = 0;

    for (let i = 0; i < comperatorData.length; i++) {
        const entry = comperatorData[i];
        console.log(`Processing word entry:`, entry);

        while (silenceIndex < silencePeriods.length) {
            const silence = silencePeriods[silenceIndex];
            console.log(`Current silence:`, silence);

            if (silence.end <= entry.start) {
                // Stille endet vor dem Wort
                mergedData.push(silence);
                silenceIndex++;
            } else if (silence.start === entry.end) {
                // Stille beginnt exakt, wo das Wort endet
                mergedData.push(entry);
                mergedData.push(silence);
                silenceIndex++;
                break;
            } else if (silence.start >= entry.end) {
                // Stille beginnt nach dem Wort, zum nächsten Wort wechseln
                break;
            } else {
                // Überlappende Silences anpassen
                const adjustedSilences = adjustSilence(silence, entry, silenceLengthThreshold);
                console.log(`Adjusted silences:`, adjustedSilences);

                mergedData.push(...adjustedSilences);

                // Überprüfen, ob die aktuelle Silence verarbeitet wurde
                if (silence.end <= entry.end) {
                    silenceIndex++;
                } else {
                    // Schutz gegen Endlosschleifen
                    console.warn(
                        "Silence overlaps multiple words or is not properly handled. Advancing silenceIndex to avoid infinite loop."
                    );
                    silenceIndex++;
                }
            }
        }
        mergedData.push(entry);
    }

    // Verbleibende Stilleperioden hinzufügen
    while (silenceIndex < silencePeriods.length) {
        mergedData.push(silencePeriods[silenceIndex++]);
    }

    // Abschließende Sortierung
    mergedData.sort((a, b) => {
        if (a.start !== b.start) {
            return a.start - b.start;
        }
        return a.end - b.end;
    });
    

    //write merged data back to JSON file
    try {
        writeFileSync(absoluteJsonPath, JSON.stringify(mergedData, null, 2), "utf-8");
        console.log("Merged data successfully written to the JSON file. ");
    } catch (error) {
        console.error("Error writing to the JSON file: ", error);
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

function adjustSilence(
    silence: WordPeriod,
    entry: WordPeriod,
    silenceLengthThreshold: number
): WordPeriod[] {
    console.log(`Adjusting silence:`, silence, `for entry:`, entry);
    const adjusted: WordPeriod[] = [];

    // Fall 1: Stille beginnt in einem Wort und endet in einem anderen
    if (silence.start >= entry.start && silence.start < entry.end) {
        const partAfterCurrentWord = { start: entry.end, end: silence.end, status: "silence" };
        adjusted.push(partAfterCurrentWord);
        return adjusted;
    }

    // Fall 2: Stille endet in Wort
    if (silence.start < entry.start && silence.end > entry.start && silence.end <= entry.end) {
        const beforeWord = { start: silence.start, end: entry.start, status: "silence" };
        if (beforeWord.end - beforeWord.start >= silenceLengthThreshold) {
            adjusted.push(beforeWord);
        }
        return adjusted;
    }

    // Fall 3: Stille beginnt in einem Wort
    if (silence.start >= entry.start && silence.start < entry.end && silence.end > entry.end) {
        const afterWord = { start: entry.end, end: silence.end, status: "silence" };
        if (afterWord.end - afterWord.start >= silenceLengthThreshold) {
            adjusted.push(afterWord);
        }
        return adjusted;
    }

    // Fall 4: Stille überlappt vollständig mit Wort
    if (silence.start >= entry.start && silence.end <= entry.end) {
        return [];
    }

    // Fall 5: Wort in Stilleperiode (wird in 2 Teile aufgeteilt)
    const beforeWord = { start: silence.start, end: entry.start, status: "silence" };
    const afterWord = { start: entry.end, end: silence.end, status: "silence" };

    if (beforeWord.end - beforeWord.start >= silenceLengthThreshold) {
        adjusted.push(beforeWord);
    }
    if (afterWord.end - afterWord.start >= silenceLengthThreshold) {
        adjusted.push(afterWord);
    }

    console.log(`Adjusted silences result:`, adjusted);
    return adjusted;
}

function insertSorted(mergedData: WordPeriod[], adjustedSilences: WordPeriod[]) {
    adjustedSilences.forEach((silence) => {
        const insertIndex = mergedData.findIndex(
            (entry) =>
                entry.start > silence.start ||
                (entry.start === silence.start && entry.end > silence.end)
        );
        if (insertIndex === -1) {
            mergedData.push(silence);
        } else {
            mergedData.splice(insertIndex, 0, silence);
        }
    });
}
/*
function mergeSilenceWithWords(
    words:WordPeriod[],
    silences: WordPeriod[],
    silenceLengthThreshold: number
): WordPeriod[] {
    const mergedData: WordPeriod[] = [];
    let silenceIndex = 0;

    for (const word of words) {
        //add all silences that end before the current word
        while (silenceIndex < silences.length && silences[silenceIndex].end <= word.start) {
            mergedData.push(silences[silenceIndex]);
            silenceIndex++;
        }

        // check if silence starts where word ends
        if (silenceIndex < silences.length && silences[silenceIndex].start < word.end) {
            mergedData.push(word);
            mergedData.push(silences[silenceIndex]);
            silenceIndex++;
            continue;
        }

        // overlapping silences
        while (silenceIndex < silences.length && silences[silenceIndex].start < word.end) {
            const silence = silences[silenceIndex];
            const adjustedSilences = adjustSilence(silence, word, silenceLengthThreshold);

            mergedData.push(...adjustedSilences);

            if (silence.end <= word.end) {
                silenceIndex++;
            } else {
                break;
            }
        }

        // add current word
        mergedData.push(word);
    }

    // add remaining silences
    while (silenceIndex < silences.length) {
        mergedData.push(silences[silenceIndex++]);
    }

    // ensure merged data is sorted
    return mergedData.sort((a,b) => a.start - b.start || a.end - b.end);
}
*/