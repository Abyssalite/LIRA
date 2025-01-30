import { Queue } from "$lib/cutQueue";
import ffmpeg from "fluent-ffmpeg";
import fs from "fs/promises";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";
import path from "path";
import { exec } from "child_process";
import { updateComparator } from "./updateComparator";

ffmpeg.setFfmpegPath(ffmpegPath.path);

/**
 * Processes the queue to remove specified sections from the audio file.
 * HAS ISSUES CUTTING "STACKED" SECTIONS / TODO: Fix this
 * @param queue - The Queue object containing the project, session, and actions.
 */
export async function cutAudio(queue: Queue) {
    checkForFFMPEG();
    const { queue: queueActions, wavPath: projectFile } = queue;
    const tempDir = path.join(path.dirname(projectFile), "temp");
    await fs.mkdir(tempDir, { recursive: true });

    let lastEndTime = 0;
    const tempFiles: string[] = [];

    // Sort queue by start times
    queueActions.sort((a, b) => a.startTime - b.startTime);
    // Fix overlapping cut actions
    for (let i = 0; i < queueActions.length - 1; i++) {
        // Fall innerer Fehler
        if (
            queueActions[i].endTime > queueActions[i + 1].startTime &&
            queueActions[i + 1].endTime < queueActions[i].endTime
        ) {
            const tmp = queueActions[i].endTime;
            queueActions[i].endTime = queueActions[i + 1].startTime;
            queueActions[i + 1].endTime = tmp;
        }
        // Fall Fehler Überschneidung
        else if (
            queueActions[i].endTime > queueActions[i + 1].startTime &&
            queueActions[i + 1].endTime > queueActions[i].endTime
        ) {
            queueActions[i].endTime = queueActions[i + 1].startTime;
        }
    }

    for (const queueAction of queueActions) {
        const startTime = queueAction.startTime;
        const endTime = queueAction.endTime;

        // Create a temp file for the section to keep before the current queue action
        const tempOutputFile = path.join(tempDir, `temp_${lastEndTime}_${startTime}.wav`);
        tempFiles.push(tempOutputFile);

        try {
            await new Promise<void>((resolve, reject) => {
                ffmpeg(projectFile)
                    .setStartTime(lastEndTime)
                    .setDuration(startTime - lastEndTime)
                    .output(tempOutputFile)
                    .on("end", () => {
                        resolve();
                    })
                    .on("error", (err) => {
                        reject(err);
                    })
                    .run();
            });

            lastEndTime = endTime;
        } catch (err) {
            console.error(
                `Error processing action: ${JSON.stringify(queueAction)}: ${String(err)}`
            );
        }
    }

    // Create a temp file for the section to keep after the last queue action
    const finalTempOutputFile = path.join(tempDir, `temp_${lastEndTime}_end.wav`);
    tempFiles.push(finalTempOutputFile);

    try {
        await new Promise<void>((resolve, reject) => {
            ffmpeg(projectFile)
                .setStartTime(lastEndTime)
                .output(finalTempOutputFile)
                .on("end", () => {
                    resolve();
                })
                .on("error", (err) => {
                    reject(err);
                })
                .run();
        });
    } catch (err) {
        console.error(`Error processing final section: ${String(err)}`);
    }

    // Concatenate all temp files into the final output file
    const finalOutputFile = path.join(
        path.dirname(projectFile),
        `${path.basename(
            projectFile,
            path.extname(projectFile)
        )}_export${path.extname(projectFile)}`
    );

    try {
        await new Promise<void>((resolve, reject) => {
            const ffmpegCommand = ffmpeg();
            tempFiles.forEach((file) => ffmpegCommand.input(file));
            ffmpegCommand
                .on("end", () => {
                    resolve();
                })
                .on("error", (err) => {
                    reject(err);
                })
                .mergeToFile(finalOutputFile, tempDir);
        });
        console.log("Audio cutting completed successfully");
        // Clean up temporary files and folder
        for (const file of tempFiles) {
            await fs.unlink(file);
        }
        await fs.rmdir(tempDir);
    } catch (err) {
        console.error(`Error concatenating files: ${String(err)}`);
    }

    const updateComparatorPath: string = finalOutputFile.substring(
        finalOutputFile.indexOf("uploads")
    );
    console.log(updateComparatorPath);
    updateComparator(updateComparatorPath);
}

function checkForFFMPEG() {
    exec("ffmpeg -version", (error, stdout, stderr) => {
        if (error) {
            console.error("FFMPEG not found:", error);
            return;
        }
        if (stderr) {
            console.error("FFMPEG error:", stderr);
            return;
        }
        console.log("FFMPEG found:", stdout);
    });
}
