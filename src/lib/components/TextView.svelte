<script lang="ts">
    import { onMount } from "svelte";
    import { getColor, fWord, currentWord } from "$lib/stores/dataStore";
    import type { WordData } from "$lib/stores/dataStore";

    let worker: Worker;
    let manuscriptWords: WordData[] = []; // Separate manuscript words
    let previousWordID = "";

    /**
     * Lifecycle method that runs when the component is mounted.
     */
    onMount(() => {
        worker = new Worker(new URL("$lib/worker/textWiewWorker.ts", import.meta.url), {
            type: "module"
        });

        worker.onerror = (error) => {
            console.error("Worker error:", error);
            manuscriptWords = [];
        };

        // Subscribe to currentTime store to sync scrolling
        currentWord.subscribe((word: string) => {
            const transcriptElement = document.getElementById("transcript");
            const manuscriptElement = document.getElementById("manuscript");

            // Scroll transcript based on current time
            if (transcriptElement) {
                highlightWord(transcriptElement, word, "transcript");
            }

            // Scroll manuscript based on current time
            if (manuscriptElement) {
                highlightWord(manuscriptElement, word, "manuscript");
            }
            previousWordID = word;
        });

        // Send filtered words to the worker
        fWord.subscribe((wordDatas: Map<string, WordData>) => {
            worker.postMessage({
                action: "mapWord",
                data: { wordDatas: wordDatas }
            });
        });

        // Handle worker responses
        worker.onmessage = (event) => {
            const { action, data } = event.data;
            if (action === "wordMapped") {
                manuscriptWords = data;
            }
        };

        return () => {
            worker.terminate();
        };
    });

    /**
     * Highlights the current word and scrolls to it.
     *
     * @param element - The HTML element to scroll.
     * @param view - The id of current text view.
     * @param wordID - The index of the current word.
     */
    function highlightWord(element: HTMLElement, wordID: string, view: string) {
        // Handle both original and split word IDs
        const targetID = wordID.includes('-word-') ? wordID : `${wordID}-word-0`;
    
        // Find all words with matching base ID
        const wordElement = document.getElementById(`word-${element.id}-${targetID}`);
        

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
                top: element.scrollTop + offsetY,
                behavior: "smooth"
            });
            resetWordColor(element, previousWordID);
        } else {
            console.log(`Word element not found: ${view}-${wordID}`);
        }
    }

    /**
     * Resets the color of the word to its original color based on its status.
     *
     * @param element - The HTML element to scroll.
     * @param index - The index of the word to reset.
     */
    function resetWordColor(element: HTMLElement, index: string) {
        const wordElement = document.getElementById(`word-${element.id}-${index}`);
        if (wordElement) {
            wordElement.style.fontWeight = "normal";
        }
    }
</script>

<div class="transcript-container">
    <div class="title">Transkript</div>
    <div class="scroll-area" id="transcript">
        <div class="content">
            {#each Array.from($fWord.values()).filter((word) => word.status !== "silence") as word}
                {#each word.word.split(" ") as part, index (index)}
                    <span
                        id={"word-transcript-${word.ID}-word-${index}"}
                        style="color: {getColor(word.status, `textview`)}"
                    >
                        {part}
                    </span>
                {/each}
            {/each}
        </div>
    </div>
</div>

<div class="manuscript-container">
    <div class="title">Manuskript</div>
    <div class="scroll-area" id="manuscript">
        <div class="content">
            {#each manuscriptWords as word, index (word.ID)}
                <span
                    id={"word-manuscript-" + word.ID}
                    style="color: {getColor(word.status, `textview`)}"
                >
                    {word.word}
                </span>
                {#if index < manuscriptWords.length - 1 && word.word !== ""}
                    {" "}
                {/if}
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
