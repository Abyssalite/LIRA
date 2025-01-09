const numberWords = [
    "null",
    "eins",
    "zwei",
    "drei",
    "vier",
    "fünf",
    "sechs",
    "sieben",
    "acht",
    "neun",
    "zehn",
    "elf",
    "zwölf",
    "dreizehn",
    "vierzehn",
    "fünfzehn",
    "sechzehn",
    "siebzehn",
    "achtzehn",
    "neunzehn",
    "zwanzig",
    "einundzwanzig",
    "zweiundzwanzig",
    "dreiundzwanzig",
    "vierundzwanzig",
    "fünfundzwanzig",
    "sechsundzwanzig",
    "siebenundzwanzig",
    "achtundzwanzig",
    "neunundzwanzig",
    "dreißig",
    "einunddreißig",
    "zweiunddreißig",
    "dreiunddreißig",
    "vierunddreißig",
    "fünfunddreißig",
    "sechsunddreißig",
    "siebenunddreißig",
    "achtunddreißig",
    "neununddreißig",
    "vierzig",
    "einundvierzig",
    "zweiundvierzig",
    "dreiundvierzig",
    "vierundvierzig",
    "fünfundvierzig",
    "sechsundvierzig",
    "siebenundvierzig",
    "achtundvierzig",
    "neunundvierzig",
    "fünfzig",
    "einundfünfzig",
    "zweiundfünfzig",
    "dreiundfünfzig",
    "vierundfünfzig",
    "fünfundfünfzig",
    "sechsundfünfzig",
    "siebenundfünfzig",
    "achtundfünfzig",
    "neunundfünfzig",
    "sechzig",
    "einundsechzig",
    "zweiundsechzig",
    "dreiundsechzig",
    "vierundsechzig",
    "fünfundsechzig",
    "sechsundsechzig",
    "siebenundsechzig",
    "achtundsechzig",
    "neunundsechzig",
    "siebzig",
    "einundsiebzig",
    "zweiundsiebzig",
    "dreiundsiebzig",
    "vierundsiebzig",
    "fünfundsiebzig",
    "sechsundsiebzig",
    "siebenundsiebzig",
    "achtundsiebzig",
    "neunundsiebzig",
    "achtzig",
    "einundachtzig",
    "zweiundachtzig",
    "dreiundachtzig",
    "vierundachtzig",
    "fünfundachtzig",
    "sechsundachtzig",
    "siebenundachtzig",
    "achtundachtzig",
    "neunundachtzig",
    "neunzig",
    "einundneunzig",
    "zweiundneunzig",
    "dreiundneunzig",
    "vierundneunzig",
    "fünfundneunzig",
    "sechsundneunzig",
    "siebenundneunzig",
    "achtundneunzig",
    "neunundneunzig"
];

function numberToWords(num: number): string {
    if (num < 100) return numberWords[num];

    if (num < 1000) {
        const hundreds = Math.floor(num / 100);
        const remainder = num % 100;

        let result: string = numberWords[hundreds] + "hundert";
        if (remainder > 0) {
            result += numberToWords(remainder);
        }
        return result;
    }

    if (num < 1000000) {
        // For numbers up to 999,999
        const thousands = Math.floor(num / 1000);
        const remainder = num % 1000;

        let result: string = numberToWords(thousands) + "tausend";
        if (remainder > 0) {
            result += numberToWords(remainder);
        }
        return result;
    }

    // If you need to extend for millions or higher, add more logic here
    return num.toString(); // fallback if we don't have the logic for large numbers
}

function replaceNumbersWithWords(text: string) {
    return text.replace(/\b\d+\b/g, (match) => {
        const num = parseInt(match, 10);
        if (num <= 999999) {
            return numberToWords(num);
        }
        return match;
    });
}

/**
 * Convert a text to an array of words
 *
 * @remarks Removes all non-alphabetic characters except spaces and split
 * the text into words. The words are then converted to lowercase and
 * removed if empty.
 *
 * @param text The text to convert
 * @returns The array of words
 */
export function textToWords(text: string): string {
    return replaceNumbersWithWords(
        // zusammensetzen von getrennten tausender zahlen etc (40 000 -> 40000)
        //  und alle ß durch ss ersetzen
        text.replace(/\b(\d+) (0{3,})\b/g, (match, group1, group2) => {
            return group1 + group2;
        })
    )
        .replace(/\n/g, "")
        .replace(/\r/g, "")
        .replace(/ß/g, "ss")
        .replace(/[^a-zA-ZäöüÄÖÜß\s]/g, "")
        .replace(/\s\s+/g, " ")
        .toLowerCase()
        .trim();
}
