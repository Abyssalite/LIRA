export function wordMerge(sptText: string, buchText: string): string {
    //speech to text split word by space into tokens lowercase
    const sptTokens = sptText.toLocaleLowerCase("de-DE").split(" ");

    // speech to text split word by space into tokens
    const originalSptTokens = sptText.split(" ");

    // book text split word by space
    const originalBuchText = buchText.split(" ");

    // book text split word by space into tokens lowercase
    const buchTokens = buchText.toLocaleLowerCase("de-DE").replaceAll("\n", "").split(" ");

    // Map of book tokens to their indices
    const buchTokenMap = new Map<string, number>();
    for (let i = 0; i < buchTokens.length; i++) {
        if (!buchTokenMap.has(buchTokens[i])) {
            buchTokenMap.set(buchTokens[i], i);
        }
    }

    //internal function to replace the tokens
    function updateTokens(index: number, combinedToken: string, length: number): boolean {
        if (buchTokenMap.has(combinedToken)) {
            const originalIndex = buchTokenMap.get(combinedToken)!;
            originalSptTokens[index] = originalBuchText[originalIndex];
            for (let j = 1; j < length; j++) {
                originalSptTokens[index + j] = "";
            }
            return true;
        }
        return false;
    }

    //loop through the text and look for matches, if found replace the tokens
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
        // const combinedDashedToken3 = sptTokens[i] + "-"
        //+ sptTokens[i + 1] + "-" + sptTokens[i + 2];
        const combinedToken2 = sptTokens[i] + sptTokens[i + 1];
        // const combinedDashedToken2 = sptTokens[i] + "-" + sptTokens[i + 1];

        if (
            updateTokens(i, combinedToken3, 3) ||
            // updateTokens(i, combinedDashedToken3, 3) ||
            updateTokens(i, combinedToken2, 2) //||
            // updateTokens(i, combinedDashedToken2, 2)
        ) {
            continue;
        }
    }
    // return the result joined by space
    return originalSptTokens.filter((token) => token !== "").join(" ");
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
