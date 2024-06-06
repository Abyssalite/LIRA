import FfmpegCommand from "fluent-ffmpeg";
var command = FfmpegCommand();

export function converter(input: string, frequency: number): void {
    var command = FfmpegCommand(input);
    command.on('error', function(err,) {
        console.log('An error occurred: ' + err.message);
       
    })
    command.audioBitrate(frequency).audioChannels(1).output('test.wav').run();
    
  

    console.log('converted'); 
}