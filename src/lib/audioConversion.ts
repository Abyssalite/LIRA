import FfmpegCommand from "fluent-ffmpeg";
var command = FfmpegCommand();

export function converter(input: string): void {
    var command = FfmpegCommand(input);
    command.on('error', function(err,) {
        console.log('An error occurred: ' + err.message);
       
    })
    command.audioBitrate(1141).audioChannels(1).output('test.wav').run();
    
  

    console.log('converted'); 
}