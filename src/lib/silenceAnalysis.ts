import { readFileSync } from 'fs';
import pkg from 'wavefile';
const { WaveFile } = pkg;

interface SilencePeriod {
  start: number;
  stop: number;
}

export async function analyzeSilence(filePath: string): Promise<SilencePeriod[]> {
    const fileBuffer: Buffer = readFileSync(filePath);
    const wav: pkg.WaveFile = new WaveFile(fileBuffer);
  
    const silenceThreshold: number = 0;
    const silenceLengthThreshold: number = 1;
    const silencePeriods: SilencePeriod[] = [];
    const sampleRate: number = wav.fmt.sampleRate;
    const byteRate: number = wav.byteRate;


    let isSilent: boolean = false;
    let silenceStart: number | null = null;
    
    //iterator over all samples in the wav file
    wav.getSamples(false, Int16Array).forEach((sample, i) => {
      //calculate timestamp of the current sample  
      const currentTime = i / sampleRate;
      //check if sample is below the silence threshold
      if (!isSilent && sample <= silenceThreshold) {
        isSilent = true;
        silenceStart = currentTime;
        //check if the silence period is longer than 1 second
      } else if (isSilent && sample > silenceThreshold) {
        isSilent = false;
        if (silenceStart !== null && (currentTime - silenceStart) >= silenceLengthThreshold) {
          silencePeriods.push({ start: silenceStart, stop: currentTime });
        }
        silenceStart = null;
      }
    });
  
    if (isSilent && silenceStart !== null) {
        const finalTime = wav.chunkSize / byteRate;
        if ((finalTime - silenceStart) >= 1) {
          silencePeriods.push({ start: silenceStart, stop: finalTime });
        }
      }
  
    return silencePeriods;
  }