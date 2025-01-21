import { convertAudio } from "./audioConversion";
import * as fs from "fs";
import * as path from "path";

export function updateComparator(exportAudioPath: string) {
    const frequency: number = 8000;
    const exportAudioName: string =
        path.basename(exportAudioPath, path.extname(exportAudioPath)) + ".wav";

    if (!exportAudioName) {
        throw new Error("Error cant find the name of the export.wav file");
    }

    const AudioName: string = exportAudioName.replace(/\_export.wav$/, ".wav");
    const cleanedExportAudioName = exportAudioName.replace(/\.wav$/, "");
    const compressedExportAudioName: string =
        cleanedExportAudioName + "_" + "compressed" + "_" + frequency + ".wav";

    try {
        convertAudio(exportAudioPath, frequency);
        console.log(compressedExportAudioName);
    } catch (error) {
        console.error("Error while converting audio: ", error);
    }

    const sessionDirectory: string = path.dirname(exportAudioPath);
    const filesToKeep: string[] = [compressedExportAudioName, exportAudioName];
    const filesToMove: string[] = [AudioName];
    const newFolderName: string = "original";

    moveFilesAndDeleteRest(sessionDirectory, filesToKeep, filesToMove, newFolderName);

    const directory: string = sessionDirectory.replace(/^uploads\//, "");
    const vosk: string = directory + "/" + exportAudioName;
    callVoskApi(vosk);
}

async function moveFilesAndDeleteRest(
    sourceDir: string,
    filesToKeep: string[],
    filesToMove: string[],
    newSubFolder: string
) {
    try {
        const targetDir = path.join(sourceDir, newSubFolder);

        if (!fs.existsSync(targetDir)) {
            fs.mkdirSync(targetDir);
        }

        const files = fs.readdirSync(sourceDir);

        for (const file of files) {
            const filePath: string = path.join(sourceDir, file);

            if (filesToKeep.includes(file)) {
                continue;
            }

            if (filesToMove.includes(file)) {
                const targetPath = path.join(targetDir, file);
                fs.renameSync(filePath, targetPath);
            } else {
                if (fs.statSync(filePath).isFile()) {
                    fs.unlinkSync(filePath);
                }
            }
        }
    } catch (error) {
        console.error("Error processing the files:", error);
    }
}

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
