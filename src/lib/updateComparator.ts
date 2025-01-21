import { convertAudio } from "./audioConversion";
import * as fs from "fs";
import * as path from "path";

/**
 * Converts the audio file to a specififc frequency and organizes files.
 * Updates the audio comparator by processing the given audio file.
 * 
 * @param exportAudioPath string - the path to the exportes audio file. 
 */
export function updateComparator(exportAudioPath: string) {
    // frequency for audio conversion
    const frequency: number = 8000;

    // name of the exported audio file
    const exportAudioName: string =
        path.basename(exportAudioPath, path.extname(exportAudioPath)) + ".wav";

    if (!exportAudioName) {
        throw new Error("Error cant find the name of the export.wav file");
    }

    const AudioName: string = exportAudioName.replace(/_export.wav$/, ".wav");
    const cleanedExportAudioName = exportAudioName.replace(/\.wav$/, "");
    const compressedExportAudioName: string =
        cleanedExportAudioName + "_" + "compressed" + "_" + frequency + ".wav";

    try {
        //convert the audio file to the target frequency
        convertAudio(exportAudioPath, frequency);
        console.log(compressedExportAudioName);
    } catch (error) {
        console.error("Error while converting audio: ", error);
    }

    const sessionDirectory: string = path.dirname(exportAudioPath);
    const filesToKeep: string[] = [compressedExportAudioName, exportAudioName];
    const filesToMove: string[] = [AudioName];
    const newFolderName: string = "original";

    //move and delete specific files
    moveFilesAndDeleteRest(sessionDirectory, filesToKeep, filesToMove, newFolderName);

    const directory: string = sessionDirectory.replace(/^uploads\//, "");
    const vosk: string = directory + "/" + exportAudioName;
    callVoskApi(vosk);
}


/**
 * Moves specifed files to a new sub folder and deletes other files in the source directory.
 * 
 * @param sourceDir string - the source directory containing files to organize.
 * @param filesToKeep string[] - list of files to retain in the source directory.
 * @param filesToMove  string[] - list of files to move into the new subfolder.
 * @param newSubFolder string - name of the new subfolder.
 */
async function moveFilesAndDeleteRest(
    sourceDir: string,
    filesToKeep: string[],
    filesToMove: string[],
    newSubFolder: string
) {
    try {
        // create target subfolder if it doesnt exist
        const targetDir = path.join(sourceDir, newSubFolder);

        if (!fs.existsSync(targetDir)) {
            fs.mkdirSync(targetDir);
        }

        //read all files in source directory
        const files = fs.readdirSync(sourceDir);

        for (const file of files) {
            const filePath: string = path.join(sourceDir, file);

            // skip files that are on the list to keep
            if (filesToKeep.includes(file)) {
                continue;
            }

            // move specified files to subfolder
            if (filesToMove.includes(file)) {
                const targetPath = path.join(targetDir, file);
                fs.renameSync(filePath, targetPath);
            } else {
                // delete other files
                if (fs.statSync(filePath).isFile()) {
                    fs.unlinkSync(filePath);
                }
            }
        }
    } catch (error) {
        console.error("Error processing the files:", error);
    }
}


/**
 * Sends a POST request to the vosk api to process the given .wav file.
 * 
 * @param wavFile string- the path to the .wav file to be processed. 
 */
async function callVoskApi(wavFile: string) {
    try {
        const response = await fetch("http://localhost:5173/api/v1/vosk", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                file: wavFile
            })
        });

        if (!response.ok) {
            throw new Error(response.statusText);
        }

        const textResponse = await response.text();

        try {
            const data = JSON.parse(textResponse);
            console.log("API response: ", data);
        } catch (jsonError) {
            console.error("Error parsing JSON response: ", jsonError);
            console.log("Received response: ", textResponse);
        }
    } catch (error) {
        console.error("APi call error: ", error);
    }
}
