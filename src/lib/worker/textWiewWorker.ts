import { type WordData } from "../stores/dataStore";

self.onmessage = function (event) {
    const { action, data } = event.data;

    if (action === "mapWord") mapWord(data.wordDatas);
};

/**
 * Load word data and filter for manuscript-specific words
 */
function mapWord(wordDatas: Map<string, WordData>) {
    const manuscriptWords: WordData[] = [];
    const allWords: WordData[] = [];
    wordDatas.forEach((item) => {
        if (!item.word) {
            return;
        }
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

        if (
            item.status === "ok" ||
            item.status === "wrong in audio" ||
            item.status === "missing in audio"
        ) {
            // Handle single-word items differently
            if (words.length === 1) {
                manuscriptWords.push({
                    ...item,
                    word: item.word,
                    ID: `${item.ID}-0`,
                    start: item.start,
                    end: item.end
                });
                return;
            } else
                words.forEach((word, index) => {
                    manuscriptWords.push({
                        ...item,
                        word: word,
                        ID: `${item.ID}-${index}`,
                        start: item.word_start[index],
                        end: item.word_end[index]
                    });
                });
        }

        // Handle single-word items differently
        if (words.length === 1) {
            allWords.push({
                ...item,
                word: item.word,
                ID: `${item.ID}-0`,
                start: item.start,
                end: item.end
            });
            return;
        } else
            words.forEach((word, index) => {
                allWords.push({
                    ...item,
                    word: word,
                    ID: `${item.ID}-${index}`,
                    start: item.word_start[index],
                    end: item.word_end[index]
                });
            });
    });
    self.postMessage({ action: "wordMapped", data: { manuscriptWords, allWords } });
}
