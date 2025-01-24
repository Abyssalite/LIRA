import { type WordData } from "../stores/dataStore";

self.onmessage = function (event) {
    const { action, data } = event.data;

    if (action === "mapWord") mapWord(data.wordDatas);
};

/**
 * Load word data and filter for manuscript-specific words
 */
function mapWord(wordDatas: Map<string, WordData>) {
    let manuscriptWords: WordData[] = [];
    wordDatas.forEach((item) => {
        console.log(item.word);
        const words = item.word.split(" ");

        // Validate timing arrays before processing
        if (!item.word_start || !item.word_end) {
            console.warn(`Missing timing data for ${item.ID}`, item);
            return;
        }

        if (item.word_start.length !== item.word_end.length) {
            console.warn(`Timing array mismatch for ${item.ID}`, item);
            return;
        }

        // Handle single-word items differently
        if (words.length === 1) {
            manuscriptWords.push({
                ...item,
                ID: item.ID,
                start: item.start,
                end: item.end
            });
            return;
        } else
            words.forEach((word, index) => {
                manuscriptWords.push({
                    ...item,
                    word: word,
                    ID: `${item.ID}-word-${index}`,
                    start: item.word_start[index],
                    end: item.word_end[index]
                });
            });
    });
    self.postMessage({ action: "wordMapped", data: manuscriptWords });
}
