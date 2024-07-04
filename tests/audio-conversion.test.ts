import { afterAll, assert, test } from "vitest";
import { convertAudio } from "$lib/audioConversion";
import {WaveFile} from "wavefile";
import * as fs from "fs";
import { afterEach, beforeEach } from "node:test";
import { log } from "console";

const inPath: string = __dirname + "/data/CantinaBand60.wav";
const outPath: string = __dirname + "/data/CantinaBand60compressed8000.wav";

// Convert a wave file, then check whether the resulting file
beforeEach(async () => {
    await convertAudio(inPath, 8000);
}); 

//Clear out the file after the tests
afterAll(async () => {
    
    fs.rmSync(outPath);
});


// Convert a wave file, then check whether the resulting file
// has the right format.

test("Convert a file to 8000 Hz mono", async () => {
    

    await convertAudio(inPath, 8000);

    // Check whether the file exists:
    assert(fs.existsSync(outPath), "Expected file does not exist!");
});

test("Check if the file is really 8000hz mono", async () => {
   

    const fileBuffer: Buffer = fs.readFileSync(outPath);
    const wav = new WaveFile(fileBuffer);

    assert(wav.fmt.sampleRate === 8000, "Sample rate is not 8000 Hz!");
    assert(wav.fmt.numChannels === 1, "Number of channels is not 1!");

    // Check the duration of the file:  

});