import FfmpegCommand from "fluent-ffmpeg";
var command = FfmpegCommand();

/**
* 
* Converts the input audio file to a new file with the specified frequency inside the inputpath.
* @param inputpath - The path of the input audio file.
* @param frequency - The desired frequency of the output audio file.
* @remarks creates a converted .wav inside the input path named after the input file+ "compressed" + frequency.
*/
export function converter(inputpath: string , frequency: number): void {
    var command = FfmpegCommand(inputpath);
    //outputPath is input with _compressed_frequeny.wav appende
    let outputPath = inputpath.split('.').slice(0, -1).join('.') + 'compressed' + frequency + '.wav';
    command.on('error', function(err) {
        console.log('An error occurred: ' + err.message);

    })
    //converts the audio file to the desired frequency and mono channel

    command.audioFrequency(frequency).audioChannels(1).output(outputPath).run();

    console.log('converted'); 
}