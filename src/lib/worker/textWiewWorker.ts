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
        const words = item.word.split(' ');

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
        }

        if (["ok", 
            "wrong in audio", 
            "audio-errors", 
            "extra in audio"].includes(item.status)) {

            const words = (item.comparedTo || item.word).split(" ");

            if (
                item.word_start?.length !== words.length ||
                item.word_end?.length !== words.length
            ) {
                console.error(`Mismatch in word timing arrays for ID ${item.ID}`);
                return;
            }

            words.forEach((word, index) => {
                manuscriptWords.push({
                    ...item,
                    word: word,
                    start: item.word_start?.[index] || item.start,
                    end: item.word_end?.[index] || item.end,
                    ID: `${item.ID}-word-${index}`, 
                    word_start: [],
                    word_end: []
                });
            });
        } else if (item.status === "missing in audio") {
                manuscriptWords.push({
                    ...item,
                    start: item.word_start?.[0] || item.start,
                end: item.word_end?.[0] || item.end
                });
            
        }
    });
    // Filter out words with an empty "word" field
    manuscriptWords = manuscriptWords.filter((word) => word.word.trim() !== "");
    self.postMessage({ action: "wordMapped", data: manuscriptWords });
}
