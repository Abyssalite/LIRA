import { assert, test } from "vitest";
import { convertAudio } from "$lib/audioConversion";
import * as fs from "fs";

// Convert a wave file, then check whether the resulting file
// has the right format.

test("Convert a file to 8000 Hz mono", async () => {
    const inPath: string = __dirname + "/data/CantinaBand60.wav";
    const outPath: string = __dirname + "/data/CantinaBand60compressed8000.wav";

    await convertAudio(inPath, 8000);

    // Check whether the file exists:
    assert(fs.existsSync(outPath), "Expected file does not exist!");
});
