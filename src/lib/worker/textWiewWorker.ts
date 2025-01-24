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

        if (item.status === "ok" || item.status === "wrong in audio") {
            const phrase = item.comparedTo || item.word;
            const words = phrase.split(' ');

            if (item.word_start?.length !== words.length || item.word_end?.length !== words.length) {
                console.error(`Mismatch in word timing arrays for ID ${item.ID}`);
                return;
            }

            words.forEach((word, index) => {
             manuscriptWords.push({ 
                ...item, 
                word: word,
                start: item.word_start[index],
                end: item.word_end[index],
                ID: `${item.ID}-${index}`,
                word_start: [],
                word_end: []
                });
            })

        } else if (item.status === "missing in audio") {
            if (item.word_start?.length > 0) {
                manuscriptWords.push({ 
                    ...item,
                    start: item.word_start[0],
                    end: item.word_end[0]
                    });
            }
        } else {
            manuscriptWords.push({
                word: "",
                status: "",
                similarity: 0,
                ID: "",
                start: 0,
                end: 0,
                word_start: [],
                word_end: []
            });
        }
    });
    // Filter out words with an empty "word" field
    manuscriptWords = manuscriptWords.filter((word) => word.word !== "");
    self.postMessage({ action: "wordMapped", data: manuscriptWords });
}
