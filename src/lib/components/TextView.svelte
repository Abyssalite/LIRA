<script lang="ts">
    import { onMount } from "svelte";
    import { currentTime, duration } from "$lib/audioStore";
    import { get } from "svelte/store";
    import {
        getColor,
        loadWordData,
        filteredWords,
        audio_wrong,
        audio_extra,
        audio_missing
    } from "$lib/dataStore";
    import type { WordData } from "$lib/dataStore";

    export let projectName: string;
    export let sessionName: string;

    let manuscriptWords: WordData[] = []; // Separate manuscript words

    /**
     * Lifecycle method that runs when the component is mounted.
     */
    onMount(async () => {
        // Load word data and filter for manuscript-specific words
        const wordData = await loadWordData(projectName, sessionName);
        manuscriptWords = wordData
            .map((item) => {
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
            const durationValue = get(duration);
            const transcriptElement = document.getElementById("transcript");
            const manuscriptElement = document.getElementById("manuscript");

            // Scroll transcript based on current time
            if (transcriptElement && durationValue > 0) {
                scrollElement(transcriptElement, $filteredWords, time);
            }

            // Scroll manuscript based on current time
            if (manuscriptElement && durationValue > 0) {
                scrollElement(manuscriptElement, manuscriptWords, time);
            }
        });

        // Load colors
        audio_wrong.set(localStorage.getItem("audio_wrong") ?? "#CB0700");
        audio_extra.set(localStorage.getItem("audio_extra") ?? "#0094c6");
        audio_missing.set(localStorage.getItem("audio_missing") ?? "#E312AB");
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
            const wordStart = words[i]?.start;
            const wordEnd = words[i]?.end;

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
        const wordElement = document.getElementById(`word-${element.id}-${index}`);
        if (wordElement) {
            wordElement.style.fontWeight = "bold";

            const parentRect = element.getBoundingClientRect();
            const wordRect = wordElement.getBoundingClientRect();

            const offsetX =
                wordRect.left - parentRect.left - parentRect.width / 2 + wordRect.width / 2;
            const offsetY =
                wordRect.top - parentRect.top - parentRect.height / 2 + wordRect.height / 2;

            element.scrollTo({
                left: element.scrollLeft + offsetX,
                top: element.scrollTop + offsetY
            });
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
        const wordElement = document.getElementById(`word-${element.id}-${index}`);
        if (wordElement) {
            wordElement.style.fontWeight = "normal";
        }
    }
</script>

<!-- 
@component
This component displays the transcript and manuscript text views side by side.
It also highlights the current word in both views,
based on the current time in the audio.
Resets the color of the word to its original color based on its status.
-->

<div class="transcript-container">
    <div class="title">Transcript</div>
    <div class="scroll-area" id="transcript">
        <div class="content">
            {#each $filteredWords as word, i}
                <span
                    style="color: {getColor(word.status, `textview`)}"
                    id={"word-transcript-" + i}
                >
                    {word.word}
                </span>
            {/each}
        </div>
    </div>
</div>

<div class="manuscript-container">
    <div class="title">Manuscript</div>
    <div class="scroll-area" id="manuscript">
        <div class="content">
            {#each manuscriptWords as word, i}
                <span
                    style="color: {getColor(word.status, `textview`)}"
                    id={"word-manuscript-" + i}
                >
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
