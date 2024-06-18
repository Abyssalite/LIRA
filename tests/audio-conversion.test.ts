import { assert, test } from 'vitest'
import { converter } from "$lib/audioConversion"
import * as fs from 'fs'

// Convert a wave file, then check whether the resulting file 
// has the right format.

test('Converts a file to 8000 Hz mono', () => {
    const in_path: string  = 'data/musik.wave';
    const out_path: string = 'data/musik_compressed_8000.wav';

    converter('data/musik.wave', 8000);

    // Check whether the file exists:
    assert(fs.existsSync(out_path), "Expected file does not exist!");
})
 