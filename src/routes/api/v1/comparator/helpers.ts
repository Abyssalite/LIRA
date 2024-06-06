import stringSimilarity from 'string-similarity';

export type CompareResult = {
	word: string;
	status: string;
	similarity?: number;
	comparedTo?: string;
	similarityA?: number;
	comparedToA?: string;
	similarityB?: number;
	comparedToB?: string;
	j?: number;
	i?: number;
};

export type MatchingSegment = {
	indexA: number;
	indexB: number;
};

export const SIMILARITY_TRESHOLD = 0.3;

/**
 * Convert a text to an array of words
 *
 * @remarks Removes all non-alphabetic characters except spaces and split the text into words. The words are then converted to lowercase and removed if empty.
 *
 * @param text The text to convert
 * @returns The array of words
 */
export function textToWords(text: string): string[] {
	return text
		.replace(/[^a-zA-ZäöüÄÖÜß\s]/g, '')
		.toLowerCase()
		.split(/\s+/)
		.filter((w) => w.trim().length > 0);
}

/**
 * Clean up the result list by removing unnecessary fields
 *
 * @param result The result list to clean up
 * @param disableForDebug If true, the cleanup is disabled and the result is returned as is
 * @returns The cleaned up result list
 */
export function cleanUpResult(
	result: CompareResult[],
	disableForDebug: boolean = false
): CompareResult[] {
	if (disableForDebug) {
		return result;
	}
	return result.map((r) => {
		// Remove fields j, i as they are only used to avoid duplicates
		delete r.j;
		delete r.i;

		// Remove fields similarityA, compareToA, similarityB, compareToB as they are only for debugging
		delete r.similarityA;
		delete r.similarityB;
		delete r.comparedToA;
		delete r.comparedToB;

		// Remove fields similarity, comparedTo if similarity is 1 as they are not needed
		if (r.similarity === 1) {
			delete r.similarity;
			delete r.comparedTo;
		}
		return r;
	});
}

/**
 * Find the next matching segment in the array
 *
 * @param array The array to search in
 * @param segment The segment to search for
 * @returns The indexes of the next matching segment
 */
export function findNextMatchingSegment(array: string[], segment: string[]): MatchingSegment {
	let indexA: number = -1;
	let indexB: number = -1;

	// Loop through the array and segment to find the next matching segment
	for (let i = 0; i < array.length; i++) {
		for (let j = 0; j < segment.length; j++) {
			// Compare the similarity of the current word in the array to the current word in the segment
			const similarity: number = stringSimilarity.compareTwoStrings(array[i], segment[j]);
			if (similarity >= SIMILARITY_TRESHOLD) {
				// If the similarity is above the treshold, we found a matching segment
				indexA = i;
				indexB = j;
			}
			break;
		}

		if (indexA !== -1 && indexB !== -1) {
			break;
		}
	}

	return { indexA, indexB };
}
