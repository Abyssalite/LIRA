export function wordMerge(sptText: string, buchText: string): string {
    // speech to text tokens and tokens from text
    const sptTokens = sptText.toLocaleLowerCase("de-DE").split(" ");
    const originalBuchText = buchText.split(" ");
    const buchTokens = buchText.toLocaleLowerCase("de-DE").split(" ");

    for (let i = 0; i < sptTokens.length - 2; i++) {
        const combinedToken2 = sptTokens[i] + sptTokens[i + 1];
        const combinedDashedToken2 = sptTokens[i] + "-" + sptTokens[i + 1];
        const combinedToken3 = sptTokens[i] + sptTokens[i + 1] + sptTokens[i + 2];
        const combinedDashedToken3 = sptTokens[i] + "-" + sptTokens[i + 1] + "-" + sptTokens[i + 2];

        let index = buchTokens.indexOf(combinedToken3);
        if (index !== -1) {
            sptTokens[i] = originalBuchText[index];
            sptTokens[i + 1] = "";
            sptTokens[i + 2] = "";
            continue;
        }

        index = buchTokens.indexOf(combinedDashedToken3);
        if (index !== -1) {
            sptTokens[i] = originalBuchText[index];
            sptTokens[i + 1] = "";
            sptTokens[i + 2] = "";
            continue;
        }

        index = buchTokens.indexOf(combinedToken2);
        if (index !== -1) {
            sptTokens[i] = originalBuchText[index];
            sptTokens[i + 1] = "";
            continue;
        }

        index = buchTokens.indexOf(combinedDashedToken2);
        if (index !== -1) {
            sptTokens[i] = originalBuchText[index];
            sptTokens[i + 1] = "";
        }
    }
    // Join all tokens back to normal string
    return sptTokens.filter((token) => token !== "").join(" ");
}