import { analyzeSilenceBuffers } from "$lib/silenceAnalysis";
import { splitWavIntoParts } from "$lib/wavSplitter";
import os from 'os';
interface SilencePeriod {
    start: number;
    stop: number;
}


export async function pseudoParallel(filePath: string, silenceThreshold: number, silenceLengthThreshold: number): Promise<SilencePeriod[]> {
    let NachKommastellen: number = 2;
    NachKommastellen = Math.pow(10, NachKommastellen);
    
    const parts = await splitWavIntoParts(filePath, os.cpus().length);
    const promises: Promise<SilencePeriod[]>[] = [];

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const promise = (async () => {
            const silencePeriods = await analyzeSilenceBuffers(part.buffer, silenceThreshold, silenceLengthThreshold);
            silencePeriods.forEach((period) => {
                period.start = Math.round((period.start + i * part.durationInSeconds + Number.EPSILON) * NachKommastellen) / NachKommastellen;
                period.stop = Math.round((period.stop + i * part.durationInSeconds + Number.EPSILON) * NachKommastellen) / NachKommastellen;
            });
            return silencePeriods;
        })();
        promises.push(promise);
    }

    const results = await Promise.all(promises);
    const silencePeriods: SilencePeriod[] = [].concat(...results);
    return silencePeriods;
}
