import Ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";

/**
 *
 
Converts the input audio file to a new file with the specified frequency inside the inputpath.
@param inputpath - The path of the input audio file.
@param frequency - The desired frequency of the output audio file.
@remarks creates a converted .wav inside the input path named a
fter the input file+ "compressed" + frequency.
*/
export async function convertAudio(inputPath: string, frequency: number): Promise<string> {
    return new Promise((resolve, reject) => {
        const command = Ffmpeg(inputPath).setFfmpegPath(ffmpegPath.path);
        const outputPath =
            inputPath.split(".").slice(0, -1).join(".") +
            "_" +
            "compressed" +
            "_" +
            frequency +
            ".wav";
        //outputPath is input with _compressed_frequeny.wav appende
        command.on("error", function (err: Error) {
            console.log("An error occurred: " + err.message);
            return reject(new Error("An error occurred: " + err.message));
        });
        command.on("end", function () {
            console.log("Finished processing");
            return resolve("Finished processing");
        });
        //converts the audio file to the desired frequency and mono channel

        command.audioFrequency(frequency).audioChannels(1).output(outputPath).run();
    });
}
