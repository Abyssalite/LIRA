export function wordMerge(sptText: string, buchText: string): string {
    // speech to text tokens and tokens from text
    const sptTokens = sptText.split(" ");
    const buchTokens = buchText.split(" ");

    for (let i = 0; i < sptTokens.length - 1; i++) {
        const combinedToken2 = sptTokens[i] + sptTokens[i + 1];
        const combinedToken3 = sptTokens[i] + sptTokens[i + 1] + sptTokens[i + 2];

        // funny word magic
        // check 3 token length (example: voran zu kommen --> voranzukommen)
        if (buchTokens.includes(combinedToken3)) {
            sptTokens[i] = combinedToken3;
            sptTokens[i + 1] = "";
            sptTokens[i + 2] = "";
        } else if (buchTokens.includes(combinedToken2)) {
            // check 2 token length (example: outdoor influencer --> Outdoorinfluencer)
            sptTokens[i] = combinedToken2;
            sptTokens[i + 1] = "";
        }
    }
    // jon all tokens back to normal string
    return sptTokens.filter((token) => token !== "").join(" ");
}
