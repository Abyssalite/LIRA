interface WordJson {
    conf: number;
    start: number;
    end: number;
    word: string;
}

export function wordMerge(sptJson: WordJson[], buchText: string): WordJson[] {
    //speech to text split word by space into tokens lowercase
    const sptTokens = sptJson.map(({ word }) => word.toLocaleLowerCase("de-DE"));

    // speech to text split word by space into tokens
    const originalSptTokens = sptJson.map(({ word }) => word);

    const originalBuchText = buchText.split(" ");
    const buchTokens = buchText.toLocaleLowerCase("de-DE").replaceAll("\n", "").split(" ");

    // Map of book tokens to their indices
    const buchTokenMap = new Map<string, number>();
    for (let i = 0; i < buchTokens.length; i++) {
        if (!buchTokenMap.has(buchTokens[i])) {
            buchTokenMap.set(buchTokens[i], i);
        }
    }

    function mergeTokens(index: number, combinedToken: string, length: number): boolean {
        if (buchTokenMap.has(combinedToken)) {
            const originalIndex = buchTokenMap.get(combinedToken)!;
            const start = sptJson[index].start;
            const end = sptJson[index + length - 1].end;

            // Replace tokens in the JSON
            sptJson[index].word = originalBuchText[originalIndex];
            sptJson[index].start = start;
            sptJson[index].end = end;
            sptJson[index].conf = Math.min(...sptJson.slice(index, index + length).map((item) => item.conf));

            // Clear merged tokens
            for (let j = 1; j < length; j++) {
                sptJson[index + j].word = "";
            }
            return true;
        }
        return false;
    }

    // Loop through the tokens and look for matches
    const limit = sptTokens.length - 2;
    for (let i = 0; i < limit; i++) {
        if (
            sptTokens[i].endsWith("heit") ||
            sptTokens[i].endsWith("keit") ||
            sptTokens[i].endsWith("ung") ||
            sptTokens[i].endsWith("schaft")
        ) {
            sptTokens[i] += "s";
        }
        const combinedToken3 = sptTokens[i] + sptTokens[i + 1] + sptTokens[i + 2];
        const combinedToken2 = sptTokens[i] + sptTokens[i + 1];

        if (
            mergeTokens(i, combinedToken3, 3) ||
            mergeTokens(i, combinedToken2, 2)
        ) {
            continue;
        }
    }

    // Filter out cleared tokens    
    return sptJson.filter((token) => token.word !== "");
}


// //still WIP, very slow (1000x compared to without levenshtein),
// // probably not feasible for large texts
// export function wordMergeWithLevenshtein(sptText: string, buchText: string): string {
//     const sptTokens = sptText.split(" ");
//     const originalSptTokens = [...sptTokens];
//     const originalBuchText = buchText.split(" ");
//     const buchTokens = buchText.toLocaleLowerCase("de-DE").split(" ");
//     const MAX_DISTANCE = 1;

//     function findClosestMatch(token: string): string | null {
//         let closestMatch = null;
//         let minDistance = MAX_DISTANCE + 1;

//         for (let i = 0; i < buchTokens.length; i++) {
//             if (buchTokens[i] === "") continue;
//             if (
//                 buchTokens[i]
//                     .toLowerCase()
//                     .trim()
//                     .replace(/[.,!?:;()]/g, "") ===
//                      token.toLowerCase().replace(/[.,!?:;()]/g, "")
//             )
//                 continue;
//             const dist = levenshtein(token.toLowerCase(), buchTokens[i]);
//             if (dist < minDistance) {
//                 minDistance = dist;
//                 closestMatch = originalBuchText[i];
//             }
//         }
//         return minDistance <= MAX_DISTANCE ? closestMatch : null;
//     }

//     for (let i = 0; i < sptTokens.length; i++) {
//         const combinedToken3 = sptTokens[i] + sptTokens[i + 1] + sptTokens[i + 2] || "";
//         const combinedDashedToken3 =
//             sptTokens[i] + "-" + sptTokens[i + 1] + "-" + sptTokens[i + 2] || "";
//         const combinedToken2 = sptTokens[i] + sptTokens[i + 1] || "";
//         const combinedDashedToken2 = sptTokens[i] + "-" + sptTokens[i + 1] || "";

//         const tokensToCheck = [
//             combinedToken3,
//             combinedDashedToken3,
//             combinedToken2,
//             combinedDashedToken2,
//             sptTokens[i]
//         ];

//         for (const token of tokensToCheck) {
//             if (token === "") continue;
//             const match = findClosestMatch(token);
//             //also remove punctuation
//             if (
//                 match &&
//                 token
//                     .toLowerCase()
//                     .trim()
//                     .replace(/[.,!?:;()]/g, "") !==
//                     match
//                         .toLowerCase()
//                         .trim()
//                         .replace(/[.,!?:;()]/g, "")
//             ) {
//                 originalSptTokens[i] = match;
//                 console.log("replaced", token, "with", match);

//                 const length = token.split(/[- ]/).length;
//                 for (let j = 1; j < length; j++) {
//                     originalSptTokens[i + j] = "";
//                 }

//                 break;
//             }
//         }
//     }

//     return originalSptTokens.filter((token) => token !== "").join(" ");
// }

// //Quelle: https://gist.github.com/keesey/e09d0af833476385b9ee13b6d26a2b84
// export function levenshtein(a: string, b: string): number {
//     if (a === b) {
//         return 0;
//     }
//     const an = a ? a.length : 0;
//     const bn = b ? b.length : 0;
//     if (an === 0) {
//         return bn;
//     }
//     if (bn === 0) {
//         return an;
//     }
//     const matrix = new Array<number[]>(bn + 1);
//     for (let i = 0; i <= bn; ++i) {
//         const row = (matrix[i] = new Array<number>(an + 1));
//         row[0] = i;
//     }
//     const firstRow = matrix[0];
//     for (let j = 1; j <= an; ++j) {
//         firstRow[j] = j;
//     }
//     for (let i = 1; i <= bn; ++i) {
//         for (let j = 1; j <= an; ++j) {
//             if (b.charAt(i - 1) === a.charAt(j - 1)) {
//                 matrix[i][j] = matrix[i - 1][j - 1];
//             } else {
//                 matrix[i][j] =
//                     Math.min(
//                         matrix[i - 1][j - 1], // substitution
//                         matrix[i][j - 1], // insertion
//                         matrix[i - 1][j] // deletion
//                     ) + 1;
//             }
//         }
//     }
//     return matrix[bn][an];
// }
