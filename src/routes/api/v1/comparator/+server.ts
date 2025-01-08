import type { RequestHandler } from "@sveltejs/kit";
import stringSimilarity from "string-similarity";
import {
    SIMILARITY_TRESHOLD,
    cleanUpResult,
    findNextMatchingSegment,
    textToWords,
    type CompareResult,
    type MatchingSegment
} from "./helpers";
import fs from "fs";
import { SVELTE_URL } from "$lib/environment";
import { getProjectSettings } from "$lib/fileManager";
import { insertanalyzeSilence } from "$lib/silenceAnalysis";

let stopwords: string[];

let voskAudioData: { start: number; end: number; word: string; conf: number }[] = [];
let id = 1;

/**
 * This endpoint compares two texts and returns a JSON of every word and its
 * comparison status which can be either 'ok', 'wrong in audio',
 * 'extra in audio' or 'missing in audio'.
 *
 * @param {Request} request the request sent to the server containing the
 * two texts to compare in the body
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request }) => {
    const body: { skript?: string; audio?: string } = await request.json();

    // Disabled for testing
    if (
        !body.skript ||
        !body.audio ||
        fs.existsSync("uploads/" + body.audio) === false ||
        fs.existsSync("uploads/" + body.skript) === false
    ) {
        return new Response("Missing skript or audio in request", { status: 400 });
    }

    if (!stopwords) {
        const data = await fetch(SVELTE_URL + "/stopwords.txt");
        if (!data?.ok) {
            console.error("Error reading stopwords file");
        } else {
            stopwords = (await data.text()).split("\r\n");
        }
    }

    return new Promise((resolve, reject) => {
        fs.readFile("uploads/" + body.audio!, "utf8", (err, _voskData) => {
            if (err) {
                console.error(err);
                const error = new Error("Error reading audio file") as Error & {
                    response?: Response;
                };
                error.response = new Response("Error reading audio file", { status: 500 });
                return reject(error);
            }

            const voskData: { partial?: string; text: string; result: [] }[] =
                JSON.parse(_voskData);

            voskAudioData = [];

            let voskAudioText = "";
            for (const data of voskData.filter((data) => !data.partial)) {
                voskAudioText += data.text + " ";
                for (const word of data.result ?? []) {
                    voskAudioData.push(word);
                }
            }

            fs.readFile("uploads/" + body.skript!, "utf8", (err, skriptData) => {
                if (err) {
                    console.error(err);
                    const error = new Error("Error reading audio file") as Error & {
                        response?: Response;
                    };
                    error.response = new Response("Error reading audio file", { status: 500 });
                    return reject(error);
                }

                const wordsA = textToWords(voskAudioText);
                const wordsB = textToWords(skriptData);

                console.log(wordsA);
                

                const result: CompareResult[] = cleanUpResult(compare(wordsA, wordsB, 0, 0, {}));

                console.log(result);

                const projectName = body.audio!.split("/")[0];
                const audioSessionName = body.audio!.split("/")[1];

                fs.writeFileSync(
                    "uploads/" + projectName + "/" + audioSessionName + "/comparator.json",
                    JSON.stringify(result, null, 2)
                );

                // call silence analysis
                const projectNameDir = `uploads/${projectName}/${audioSessionName}`;
                fs.readdir(projectNameDir, (err, files) => {
                    if (err) {
                        console.error("Error reading the directory", err);
                        return;
                    }

                    void (async () => {
                        const wavPath =
                            "uploads/" +
                            projectName +
                            "/" +
                            audioSessionName +
                            "/" +
                            files.find((data) => data.endsWith("_compressed_8000.wav"));

                        if (wavPath) {
                            console.log("Found audio file for silence analysis:", wavPath);

                            const projectSettings = getProjectSettings(projectName);
                            if (projectSettings) {
                                const settings = JSON.parse(projectSettings);
                                const silenceThreshold = settings.silenceThreshold;
                                const silenceLengthThreshold = settings.silenceLengthThreshold;

                                const jsonPath =
                                    "uploads/" +
                                    projectName +
                                    "/" +
                                    audioSessionName +
                                    "/" +
                                    "comparator.json";

                                console.log("Silence Threshold:", silenceThreshold);
                                console.log("Silence Length Threshold:", silenceLengthThreshold);

                                await insertanalyzeSilence(
                                    wavPath,
                                    silenceThreshold,
                                    silenceLengthThreshold,
                                    jsonPath
                                );
                            } else {
                                console.error("Cannot load project settings");
                            }
                        } else {
                            console.log("No matching audio file found for silence analysis.");
                        }
                    })();
                });

                resolve(
                    new Response(JSON.stringify(result), {
                        status: 200,
                        headers: { "Content-Type": "application/json" }
                    })
                );
            });
        });
    });
};

/**
 * Compare two arrays of words and return a list of results
 *
 * @param wordsA The first array of words, which is the base
 * @param wordsB The second array of words, which is compared to the base
 * @param result The result list to append to (used for recursion)
 * @returns The result list
 */
function compare(
    wordsA: string[],
    wordsB: string[],
    startIndexA = 0,
    startIndexB = 0,
    result: Record<string, CompareResult>
): Record<string, CompareResult> {
    let j: number = startIndexB;

    // Compare each word in wordsA to the corresponding word in wordsB
    for (let i = startIndexA; i < wordsA.length; i++) {
        if (i != startIndexA) showError = true;

        // Check if we have reached the end of wordsB, if so, mark the word
        // in wordsA as 'extra in audio'
        if (j >= wordsB.length) {
            result[i + "_" + j] = {
                ID: id + "_extra-in-audio",
                word: wordsA[i],
                status: "extra in audio",
                start: voskAudioData[i].start,
                end: voskAudioData[i].end,
                vosk_confidence: voskAudioData[i].conf
            };
            id++;
            continue;
        }

        // If words are above the similarity treshold, mark as 'ok'
        const similarity: number = stringSimilarity.compareTwoStrings(wordsA[i], wordsB[j]);
        if (similarity >= SIMILARITY_TRESHOLD) {
            result[i + "_" + j] = {
                ID: id + "_ok",
                word: wordsA[i],
                status: "ok",
                similarity,
                comparedTo: wordsB[j],
                start: voskAudioData[i].start,
                end: voskAudioData[i].end,
                vosk_confidence: voskAudioData[i].conf
            };
            id++;
            j++;
            continue;
        }
        // Check if the current word in wordsA is equal to the next word
        // in wordsB and if its within the similarity threshold
        const similarityNext: number = !wordsB[j + 1]
            ? 0
            : stringSimilarity.compareTwoStrings(wordsA[i], wordsB[j + 1]);
        if (similarityNext >= SIMILARITY_TRESHOLD) {
            // Only add to results if not already added, to avoid duplicates
            // when previously stated an error with missing words in audio
            result[i + "_" + j] = {
                ID: id + "_missing-in-audio",
                word: wordsB[j],
                status: "missing in audio"
            };
            id++;
            result[i + "_" + (j + 1)] = {
                ID: id + "_ok",
                word: wordsB[j + 1],
                status: "ok",
                similarity: similarityNext,
                comparedTo: wordsA[i],
                start: voskAudioData[i].start,
                end: voskAudioData[i].end,
                vosk_confidence: voskAudioData[i].conf
            };
            id++;

            // Skip the already processed words in wordsB
            j = j + 2;
            continue;
        }

        // Check if the current word in wordsB is within the similarity
        // treshold of the next word in wordsA because it might be a missing
        // word in audio and not a wrong word
        if (wordsA.length > i + 1 && wordsB.length > j) {
            const similarityPrev: number = stringSimilarity.compareTwoStrings(
                wordsA[i + 1],
                wordsB[j]
            );
            if (similarityPrev >= SIMILARITY_TRESHOLD) {
                result[i + "_" + j] = {
                    ID: id + "_extra-in-audio",
                    word: wordsA[i],
                    status: "extra in audio",
                    start: voskAudioData[i].start,
                    end: voskAudioData[i].end,
                    vosk_confidence: voskAudioData[i].conf
                };
                id++;
                continue;
            }
        }

        // If its not extra or missing, mark as 'wrong in audio' and
        // add the correct word for reference
        if (showError) {
            result[i + "_" + j] = {
                ID: id + "_wrong-in-audio",
                word: wordsA[i],
                status: "wrong in audio",
                similarity,
                comparedTo: wordsB[j],
                start: voskAudioData[i].start,
                end: voskAudioData[i].end,
                vosk_confidence: voskAudioData[i].conf
            };
            id++;
        }
        j++;

        let nextBaseWordIndexA = i;

        //If the current word in wordsA is a stopword, move to the next word that isnt one
        if (stopwords.includes(wordsA[i])) {
            for (let k = i; k < wordsA.length; k++) {
                if (!stopwords.includes(wordsA[k]) || wordsA[k].length < 3) {
                    nextBaseWordIndexA = k;
                    break;
                }
            }
        }

        // Loop until we find a matching word in wordsB to continue
        // the comparison
        for (let k = j; k < wordsB.length; k++) {
            if (stopwords.includes(wordsB[k]) || wordsB[k].length < 3) continue;

            // Similarity of the current word in wordsA to the
            // current word in wordsB
            /*const similarity: number = stringSimilarity.compareTwoStrings(
                wordsA[nextBaseWordIndexA] ?? "",
                wordsB[k] ?? ""
            );*/
            // Similarity of the next word in wordsA to the
            // current word in wordsB
            /*const similarityNext: number = stringSimilarity.compareTwoStrings(
                wordsA[nextBaseWordIndexA + 1] ?? "",
                wordsB[k] ?? ""
            );*/
            //if (similarity < SIMILARITY_TRESHOLD && similarityNext
            // < SIMILARITY_TRESHOLD) continue;

            /*if (similarity >= SIMILARITY_TRESHOLD || similarityNext >= SIMILARITY_TRESHOLD) {
                // If the similarity is above the treshold, we found a
                // matching word and can continue the comparison
                j = k;
                //console.log("2");

                break;
            }*/

            // This is used to find a new entry point for the comparison
            // which is the next matching word or segment
            // Can be experimted with by searching not only for one
            // word but for a segment of words but it worked
            // best with one word in my tests
            const { indexA, indexB }: MatchingSegment = findNextMatchingSegment(
                stopwords,
                wordsA,
                wordsB,
                nextBaseWordIndexA,
                j
            );
            if (indexA === -1 || indexB === -1) {
                continue;
            }

            // Add the missing words in audio and skript between
            // the old position and the new one to the result list
            for (let o = nextBaseWordIndexA; o < indexA; o++) {
                result[o + "_" + j] = {
                    ID: id + "_extra-in-audio",
                    word: wordsA[o],
                    status: "extra in audio",
                    start: voskAudioData[o].start,
                    end: voskAudioData[o].end,
                    vosk_confidence: voskAudioData[o].conf
                };
                id++;
            }
            if (showError) {
                for (let k = j; k < indexB; k++) {
                    result[i + "_" + k] = {
                        ID: id + "_missing-in-audio",
                        word: wordsB[k],
                        status: "missing in audio"
                    };
                    id++;
                }
            }

            // If we found a matching segment, we can continue
            // the comparison from there
            return compare(wordsA, wordsB, indexA, indexB, result);
        }
    }

    // Add remaining words in wordsB as 'missing in audio'
    /* while (j < wordsB.length) {
        result[wordsA.length + "_" + j] = {
            ID: id,
            word: wordsB[j],
            status: "missing in audio"
        };
        id++;
        j++;
    }*/

    return result;
}

let showError = false;
