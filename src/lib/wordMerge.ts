export function wordMerge(sptText: string, buchText: string): string {
    const sptTokens = sptText.toLocaleLowerCase("de-DE").split(" ");
    const originalSptTokens = sptText.split(" ");
    const originalBuchText = buchText.split(" ");
    const buchTokens = buchText.toLocaleLowerCase("de-DE").split(" ");
    const buchTokenSet = new Set(buchTokens);

    function updateTokens(index: number, combinedToken: string, length: number): boolean {
        if (buchTokenSet.has(combinedToken)) {
            const originalIndex = buchTokens.indexOf(combinedToken);
            originalSptTokens[index] = originalBuchText[originalIndex];
            for (let j = 1; j < length; j++) {
                originalSptTokens[index + j] = "";
            }
            return true;
        }
        return false;
    }

    for (let i = 0; i < sptTokens.length - 2; i++) {
        const combinedToken3 = sptTokens[i] + sptTokens[i + 1] + sptTokens[i + 2];
        const combinedDashedToken3 = sptTokens[i] + "-" + sptTokens[i + 1] + "-" + sptTokens[i + 2];
        const combinedToken2 = sptTokens[i] + sptTokens[i + 1];
        const combinedDashedToken2 = sptTokens[i] + "-" + sptTokens[i + 1];

        if (updateTokens(i, combinedToken3, 3) || updateTokens(i, combinedDashedToken3, 3) ||
            updateTokens(i, combinedToken2, 2) || updateTokens(i, combinedDashedToken2, 2)) {
            continue;
        }
    }

    return originalSptTokens.filter((token) => token !== "").join(" ");
}