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

const texta = `
Dieser Teil fehlt Bronsky,
Pi mal Daumen Produktionsfassung
2/250
DER LAUCH UND DER STIEFEL
Als ich Moni Kosinsky
zum ersten Mal sah, hielt ich sie wahlweise für
eine Sekretärin oder für eine Kantinenfrau, die sich verlaufen hatte. Ich
wunderte mich noch, wie man sich derart verirren konnte: Die Mensa
befand sich einen zehnminütigen Fußweg entfernt. Die erste Vorlesung
in Analysis hatte vor einer Viertelstunde begonnen, und Moni stand in
der Tür, die jämmerlich gequietscht und dadurch alle Aufmerksamkeit
auf sich gezogen hatte. Sie trug einen roten Kunstlederrock und eine
tief ausgeschnittene Bluse mit Leopardenmuster. Über ihrer Schulter
hing eine blaue, knallvolle Ikea-Tasche.
Professor Zschau hielt mitten im Satz inne, die Hand mit der Kreide in
der Luft.
`;

const textb = `
Bronski,
Pie mal Daumen Produktions fassung
2/250
DER LAUCH UND DEs STIEFELs
Als du ok das ist ein test lol Mohni Kosinski
zum ersten Mahl sah, HIELT ich sie wahlweise für
eine Sekretärin oder für eine Kantinen frau, die sich verlaufen hatte. Ich
wunderte mich noch, wieman sich der art verirren konnte: Die Mensa
befindet sich einen zehn minütigen Fußweg entfernt. Die erste Vorlesung
in Analysis hatte vor einer Viertelstunde begonnen, und Moni stand in
der Tür, die jämmerlich gequietscht und dadurch alle Aufmerksamkeit
auf sich gezogen hatte. Sie trug einen roten Kunstlederrock und eine
tief ausgeschnittene Bluse mit Leopardenmuster. Über ihrer Schulter
hing eine blaue, knallvolle Ikea-Tasche.
Professor Zschau hielt mitten im Satz inne, die Hand mit der Kreide in
der Luft. Dieser Teil ist extra
`;

/**
 * This endpoint compares two texts and returns a JSON of every word and its
 * comparison status which can be either 'ok', 'wrong in audio, should be ...',
 * 'missing in audio' or 'extra in audio'.
 *
 * @param {Request} request the request sent to the server containing the
 * two texts to compare in the body
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request }) => {
    const body = await request.json();

    // Disabled for testing
    /*if (!body.skript || !body.audio) {
		return new Response('Missing skript or audio in request', 
        { status: 400 });
	}*/

    const wordsA = textToWords(body.skript ?? texta);
    const wordsB = textToWords(body.audio ?? textb);

    // Compare the two texts based on texta as the base and clean up the result
    const result: CompareResult[] = cleanUpResult(
        compare(wordsA, wordsB, 0, 0, {})
    );

    return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json" }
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
        // Check if we have reached the end of wordsB, if so, mark the word
        // in wordsA as 'missing in audio'

        if (j >= wordsB.length) {
            result[i + "_" + j] = {
                word: wordsA[i],
                status: "missing in audio"
            };
            continue;
        }

        // If words are above the similarity treshold, mark as 'ok'
        const similarity: number = stringSimilarity.compareTwoStrings(
            wordsA[i],
            wordsB[j]
        );
        if (similarity >= SIMILARITY_TRESHOLD) {
            result[i + "_" + j] = {
                word: wordsB[j],
                status: "ok",
                similarity,
                comparedTo: wordsA[i]
            };
            j++;
        } else {
            // Check if the current word in wordsA is equal to the next word
            // in wordsB and if its within the similarity threshold
            const similarityNext: number = !wordsB[j + 1]
                ? 0
                : stringSimilarity.compareTwoStrings(wordsA[i], wordsB[j + 1]);
            if (similarityNext >= SIMILARITY_TRESHOLD) {
                // Only add to results if not already added, to avoid duplicates
                // when previously stated an error with missing words in audio
                result[i + "_" + j] = {
                    word: wordsB[j],
                    status: "extra in audio"
                };
                result[i + "_" + (j + 1)] = {
                    word: wordsB[j + 1],
                    status: "ok",
                    similarity: similarityNext,
                    comparedTo: wordsA[i]
                };

                // Skip the already processed words in wordsB
                j = j + 2;
                continue;
            }

            // Check if the current word in wordsB is within the similarity
            // treshold of the next word in wordsA because it might be a missing
            // word in audio and not a wrong word
            if (wordsA.length > i + 1 && wordsB.length > j) {
                const similarityPrev: number =
                    stringSimilarity.compareTwoStrings(
                        wordsA[i + 1],
                        wordsB[j]
                    );
                if (similarityPrev >= SIMILARITY_TRESHOLD) {
                    result[i + "_" + j] = {
                        word: wordsA[i],
                        status: "missing in audio"
                    };
                    continue;
                }
            }

            // If its not extra or missing, mark as 'wrong in audio' and
            // add the correct word for reference
            result[i + "_" + j] = {
                word: wordsB[j],
                status: "wrong in audio, should be " + wordsA[i],
                similarity,
                comparedTo: wordsA[i]
            };
            j++;

            // Loop until we find a matching word in wordsB to continue
            // the comparison
            for (let k = j; k < wordsB.length; k++) {
                // Similarity of the current word in wordsA to the
                // current word in wordsB
                const similarity: number = stringSimilarity.compareTwoStrings(
                    wordsA[i] ?? "",
                    wordsB[k] ?? ""
                );
                // Similarity of the next word in wordsA to the
                // current word in wordsB
                const similarityNext: number =
                    stringSimilarity.compareTwoStrings(
                        wordsA[i + 1] ?? "",
                        wordsB[k] ?? ""
                    );
                if (
                    similarity >= SIMILARITY_TRESHOLD ||
                    similarityNext >= SIMILARITY_TRESHOLD
                ) {
                    // If the similarity is above the treshold, we found a
                    // matching word and can continue the comparison
                    j = k;
                    break;
                }

                // If the similarity is below the treshold, mark the
                // word in wordsB as 'extra in audio' and add it to the
                // result list
                /*if (positions.indexOf(i + '_' + j) === -1 || true) {
						result.push({
							word: wordsB[k],
							status: 'extra in audio',
							similarityA: similarity,
							similarityB: similarityNext,
							comparedToA: wordsA[i],
							comparedToB: wordsA[i + 1],
							j: k,
							i
						});
						positions.push(i + '_' + k);
					}*/

                // This is used to find a new entry point for the comparison
                // which is the next matching word or segment
                // Can be experimted with by searching not only for one
                // word but for a segment of words but it worked
                // best with one word in my tests
                const { indexA, indexB }: MatchingSegment =
                    findNextMatchingSegment(wordsA, wordsB, i, j);

                if (indexA === -1 || indexB === -1) {
                    continue;
                }

                // Add the missing words in audio and skript between
                // the old position and the new one to the result list
                for (let o = i; o < indexA; o++) {
                    result[o + "_" + j] = {
                        word: wordsA[o],
                        status: "missing in audio"
                    };
                }
                for (let k = j; k < indexB; k++) {
                    result[i + "_" + k] = {
                        word: wordsB[k],
                        status: "missing in skript"
                    };
                }

                // If we found a matching segment, we can continue
                // the comparison from there
                return compare(wordsA, wordsB, indexA, indexB, result);
            }
        }
    }

    // Add remaining words in wordsB as 'extra in audio'
    while (j < wordsB.length) {
        result[wordsA.length + "_" + j] = {
            word: wordsB[j],
            status: "extra in audio"
        };
        j++;
    }

    return result;
}
