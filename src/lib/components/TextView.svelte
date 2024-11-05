<script lang="ts">
    import { onMount } from "svelte";
    import { currentTime, duration } from "$lib/audioStore";
    import { get } from "svelte/store";
    import { SVELTE_URL } from "$lib/environment";
    export let projectName;
    export let sessionName;

    const DEBUG = false; // Set to true to enable debug logging

    /**
     * Interface representing the structure of word data.
     */
    interface WordData {
        word: string;
        status: string;
        similarity?: number;
        comparedTo?: string;
        start?: number;
        end?: number;
    }

    // State variables
    let filteredWords: WordData[] = [];
    let manuscriptWords: WordData[] = [];

    /**
     * Lifecycle method that runs when the component is mounted.
     */
    onMount(async () => {
        try {
            // Fetch word data from a JSON file
            const url = SVELTE_URL + "/api/v1/fileManager/getJSON";
            const projektName = `${projectName}`;
            const aufnahmeTag = `${sessionName}`;
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ aufnahmeTag, projektName })
            });
            if (!response.ok) {
                throw new Error("Network response was not ok");
            }
            const data: WordData[] = await response.json();

            // Filter words for the transcript
            filteredWords = data.filter(
                (item: WordData) =>
                    item.status === "ok" ||
                    item.status === "extra in audio" ||
                    item.status === "wrong in audio"
            );

            // Prepare words for the manuscript
            manuscriptWords = data
                .map((item: WordData) => {
                    if (item.status === "ok" || item.status === "wrong in audio") {
                        return { ...item, word: item.comparedTo ?? item.word };
                    } else if (item.status === "missing in audio") {
                        return { ...item };
                    } else {
                        return { word: "", status: "", similarity: 0 };
                    }
                })
                .filter((word) => word.word !== "");

            // Subscribe to currentTime store to sync scrolling
            currentTime.subscribe((time: number) => {
                const durationValue: number = get(duration);
                const transcriptElement: HTMLElement | null = document.getElementById("transcript");
                const manuscriptElement: HTMLElement | null = document.getElementById("manuscript");

                if (DEBUG) {
                    console.log(`Current time: ${time}, Duration: ${durationValue}`);
                }

                // Scroll transcript based on current time
                if (transcriptElement && durationValue > 0) {
                    if (DEBUG) console.log("Scrolling transcript");
                    scrollElement(transcriptElement, filteredWords, time);
                }

                // Scroll manuscript based on current time
                if (manuscriptElement && durationValue > 0) {
                    if (DEBUG) console.log("Scrolling manuscript");
                    scrollElement(manuscriptElement, manuscriptWords, time);
                }
            });
        } catch (error) {
            console.error("Error loading JSON file:", error);
        }
    });

    /**
     * Scrolls the given element to the word corresponding to the current time.
     *
     * @param element - The HTML element to scroll.
     * @param words - The array of word data.
     * @param time - The current time in the audio.
     */
    function scrollElement(element: HTMLElement, words: WordData[], time: number): void {
        for (let i = 0; i < words.length; i++) {
            const wordStart: number | undefined = words[i]?.start;
            const wordEnd: number | undefined = words[i]?.end;

            // Check if the current word is within the time range.
            if (
                wordStart !== undefined &&
                wordEnd !== undefined &&
                wordStart <= time &&
                wordEnd >= time
            ) {
                highlightWord(element, words, i);
                break;
            } else {
                resetWordColor(element, words, i);
            }
        }
    }

    /**
     * Highlights the current word and scrolls to it.
     *
     * @param element - The HTML element to scroll.
     * @param words - The array of word data.
     * @param index - The index of the current word.
     */
    function highlightWord(element: HTMLElement, words: WordData[], index: number) {
        const wordElement: HTMLElement | null = document.getElementById(
            `word-${element.id}-${index}`
        );
        if (wordElement) {
            if (DEBUG) {
                console.log(`Scrolling to word "${words[index].word}" at position ${index}`);
            }

            // wordElement.style.border = "2px solid orange"; //Barrierefreiheitoption
            wordElement.style.fontWeight = "bold";

            const parentRect = element.getBoundingClientRect();
            const wordRect = wordElement.getBoundingClientRect();

            const offsetX =
                wordRect.left - parentRect.left - parentRect.width / 2 + wordRect.width / 2;
            const offsetY =
                wordRect.top - parentRect.top - parentRect.height / 2 + wordRect.height / 2;

            if (DEBUG) {
                console.log(
                    `Before scroll: element.scrollLeft=${element.scrollLeft}, ` +
                        `element.scrollTop=${element.scrollTop}, ` +
                        `wordElement.offsetLeft=${wordElement.offsetLeft}, ` +
                        `wordElement.offsetTop=${wordElement.offsetTop}`
                );
            }

            element.scrollTo({
                left: element.scrollLeft + offsetX,
                top: element.scrollTop + offsetY
            });

            if (DEBUG) {
                console.log(
                    `After scroll: element.scrollLeft=${element.scrollLeft}, ` +
                        `element.scrollTop=${element.scrollTop}, ` +
                        `offsetX=${offsetX}, offsetY=${offsetY}`
                );
            }
        } else {
            console.error(`Word element not found: word-${element.id}-${index}`);
        }
    }

    /**
     * Resets the color of the word to its original color based on its status.
     *
     * @param element - The HTML element to scroll.
     * @param words - The array of word data.
     * @param index - The index of the word to reset.
     */
    function resetWordColor(element: HTMLElement, words: WordData[], index: number) {
        const wordElement: HTMLElement | null = document.getElementById(
            `word-${element.id}-${index}`
        );
        if (wordElement) {
            wordElement.style.fontWeight = "normal";
        }
    }


    // audio mistake color variables
    let audio_wrong = "CB0700";
    let audio_extra = "0094c6";
    let audio_missing = "E312AB";

    /**
     * Get the color based on the word's status.
     *
     * @param status - The status of the word.
     * @returns The color for the word.
     */
    function getColor(status: string): string {
        switch (status) {
            case "wrong in audio":
                return audio_wrong; //rot CB0700
            case "extra in audio":
                return audio_extra; //blau 0094c6
            case "missing in audio":
                return audio_missing; //pink E312AB
            default:
                return "black";
        }
    }
</script>

<!--
@component
This svelte-component synchronizes the display of transcript and manuscript texts
with the current playback time of an audio. The texts are displayed in two separate
scrollable areas. The transcript text is filtered to show only words that are present
in the audio, while the manuscript text shows all words with their status. The component
subscribes to the `currentTime` store to scroll the texts based on the current time of
the audio.
-->

<div class="transcript-container">
    <div class="title">Transkript</div>
    <div class="scroll-area" id="transcript">
        <div class="content">
            {#each filteredWords as word, i}
                <span style="color: {getColor(word.status)}" id={"word-transcript-" + i}>
                    {word.word}
                </span>
            {/each}
        </div>
    </div>
</div>

<!-- Boxensetting für Barrierefreiheit:
  <div class="manuscript-container">
    <div class="title">Manuskript</div>
    <div class="scroll-area" id="manuscript">
        <div class="content">
            {#each manuscriptWords as word, i}
                <span
                    class="border-2 border-[{getColor(word.status)}] bg-[{getColor(
                        word.status
                    )}] bg-opacity-20"
                    id={"word-manuscript-" + i}
                >
                    {word.word}
                </span>
                <span></span>
            {/each}
        </div>
    </div>
</div>-->

<div class="manuscript-container">
    <div class="title">Manuskript</div>
    <div class="scroll-area" id="manuscript">
        <div class="content">
            {#each manuscriptWords as word, i}
                <span style="color: {getColor(word.status)}" id={"word-manuscript-" + i}>
                    {word.word}
                </span>
            {/each}
        </div>
    </div>
</div>

<style>
    .transcript-container,
    .manuscript-container {
        margin-top: 1rem;
        border: 1px solid black;
        border-radius: 0.375rem; /* rounded-md equivalent */
    }

    .title {
        margin: 0.25rem;
        padding: 0.25rem 0.1rem;
    }

    .scroll-area {
        height: 80px;
        overflow: auto;
    }

    .content {
        padding: 0.75rem 1.25rem;
        border: 0px solid black;
        white-space: nowrap;
        border-radius: 0.375rem; /* rounded-md equivalent */
        font-size: x-large;
    }

    span {
        display: inline-block;
        white-space: nowrap;
        padding: 0.2rem;
    }
</style>
