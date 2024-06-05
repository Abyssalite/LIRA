import { readFileSync } from 'fs';
import ffmpeg from 'fluent-ffmpeg';
import { Writable } from 'stream';
import { Worker } from 'worker_threads';

import pkg from 'wavefile';
const { WaveFile } = pkg;



interface SilencePeriod {
  start: number;
  stop: number;
}

interface FilePart {
  buffer: Buffer;
  durationInSeconds: number;
}

/**
 * Analyzes a .wav file and returns an array of silence periods.
 * 
 * @remarks 
 * .wav file bitrate should be around 8  and HAS to be mono and smaller than 2GB. checks the amplitude of all samples, hence the mono requirement and the low bitrate requirement.
 * if the samples exceed the silenceThreshold, the sample is considered silent. If a silence period is longer than silenceLengthThreshold, it is added to the result array.
 * 
 * @param filePath the path to the MONO(!!!) .wav file, to be analyzed
 * @param silenceThreshold the threshold below which a sample is considered silent. Default is 1000. 
 * @param silenceLengthThreshold the minimum length of a silence period in seconds. Default is 1. 
 * @returns SilencePeriod[] an array of silence periods, where each silence period is an object with a start and stop time
 */
export function analyzeSilence(filePath: string, silenceThreshold: number, silenceLengthThreshold: number): Promise<SilencePeriod[]> {
  const fileBuffer: Buffer = readFileSync(filePath);

  return analyzeSilenceBuffers(fileBuffer, silenceThreshold, silenceLengthThreshold);
}


async function analyzeSilenceBuffers(fileBuffer: Buffer, silenceThreshold: number, silenceLengthThreshold: number): Promise<SilencePeriod[]> {
  


  const wav: pkg.WaveFile = new WaveFile(fileBuffer);
  const silencePeriods: SilencePeriod[] = [];



  const sampleRate: number = wav.fmt.sampleRate;
  const byteRate: number = wav.byteRate;


  let isSilent: boolean = false;
  let silenceStart: number | null = null;

  //check if the file is stereo , if it is, throw an error
  if (wav.fmt.numChannels === 2) {
    throw new Error('Stereo files are not supported');
  }

  //iterator over all samples in the wav file
  wav.getSamples(false, Int16Array).forEach((sample, i) => {
    sample = Math.abs(sample);
    //calculate timestamp of the current sample
    const currentTime: number = i / sampleRate;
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
  //if the file ends in silence, add the silence period to the result array
  if (isSilent && silenceStart !== null) {
    const finalTime: number = wav.chunkSize / byteRate;
    if ((finalTime - silenceStart) >= 1) {
      silencePeriods.push({ start: silenceStart, stop: finalTime });
    }
  }

  return silencePeriods;
}



async function splitWavIntoParts(filepath: string, n: number): Promise<FilePart[]> {
  return new Promise<FilePart[]>((resolve, reject) => {
    ffmpeg.ffprobe(filepath, async (err, metadata) => {
      if (err) {
        reject(err);
        return;
      }

      const totalDuration = metadata.format.duration as number;
      const partDuration = totalDuration / n;

      const fileParts: FilePart[] = [];

      for (let i = 0; i < n; i++) {
        const start = partDuration * i;
        const end = partDuration * (i + 1);

        const partBuffer = await extractPart(filepath, start, end);
        fileParts.push({
          buffer: partBuffer,
          durationInSeconds: partDuration
        });
      }

      resolve(fileParts);
    });
  });
}

async function extractPart(filepath: string, start: number, end: number): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    const outputStream = new Writable({
      write(chunk, encoding, callback) {
        output.push(chunk);
        callback();
      }
    });

    const output: Buffer[] = [];

    ffmpeg(filepath)
      .setStartTime(start)
      .setDuration(end - start)
      .toFormat('wav')
      .noVideo()
      .outputOptions('-acodec pcm_s16le')
      .output(outputStream)
      .on('error', (err) => {
        reject(err);
      })
      .on('end', () => {
        const buffer = Buffer.concat(output);
        resolve(buffer);
      })
      .run();
  });
}


