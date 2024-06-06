import ffmpeg from 'fluent-ffmpeg';
import { Writable } from 'stream';

interface FilePart {
    buffer: Buffer;
    durationInSeconds: number;
}



export async function splitWavIntoParts(filepath: string, n: number): Promise<FilePart[]> {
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

