<!--
  `TextView.svelte`
 
  Diese Svelte `@component` zeigt zwei synchronisierte Textansichten: ein `transcript` und ein `manuscript`.
  Es hebt das aktuelle `word` in beiden Ansichten hervor und scrollt zu ihm basierend auf der aktuellen `time`.
 
  **Imports:**
  - `onMount`: Svelte `lifecycle`-Methode, um Code auszuführen, wenn die `component` gemountet wird.
  - `getColor`, `fWord`, `currentWord`: `Stores` und `functions` aus dem `dataStore`-Modul.
  - `WordData`: `Type`-Definition für `word data` aus dem `dataStore`-Modul.
 
  **Variablen:**
  - `worker`: `Web Worker`-Instanz zur Verarbeitung von `word data`.
  - `manuscriptWords`: `Array`, um `manuscript words` zu speichern.
  - `previous`: `String`, um das vorherige `word` zu speichern, damit dessen `color` zurückgesetzt werden kann.
 
  **Lifecycle-Methoden:**
  - `onMount`: Initialisiert den `Web Worker`, abonniert `stores` und richtet die `message handling` ein.
 
  **Funktionen:**
  - `highlightWord`: Hebt das aktuelle `word` hervor und scrollt zu ihm in dem angegebenen `element`.
  - `resetWordColor`: Setzt die `color` des `word` auf seine ursprüngliche `color` basierend auf seinem `status` zurück.
 
  **HTML-Struktur:**
  - `transcript-container`: Container für die `transcript`-Ansicht.
  - `manuscript-container`: Container für die `manuscript`-Ansicht.
  - `scroll-area`: Scrollbarer Bereich für die `text views`.
  - `content`: `Content area` für die `text views`.
 
  **Styles:**
  - `Styles` für die `transcript`- und `manuscript`-Container, `titles`, `scroll areas`, `content` und `spans`.
-->

<script lang="ts">
    import { onMount } from "svelte";
    import { getColor, fWord, currentWord } from "$lib/stores/dataStore";
    import type { WordData } from "$lib/stores/dataStore";

    let worker: Worker;
    let manuscriptWords: WordData[] = []; // Separate manuscript words
    let previous = "";

    /**
     * Lifecycle method that runs when the component is mounted.
     */
    onMount(() => {
        worker = new Worker(new URL("$lib/worker/textWiewWorker.ts", import.meta.url), {
            type: "module"
        });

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
            previous = word;
        });

        fWord.subscribe((wordDatas: Map<string, WordData>) => {
            worker.postMessage({
                action: "mapWord",
                data: { wordDatas: wordDatas }
            });
        });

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
     * @param index - The index of the current word.
     */
    function highlightWord(element: HTMLElement, index: string, view: string) {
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
            resetWordColor(element, previous);
        } else {
            console.log(`Word element not found: ${view}-${index}`);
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
                <span
                    style="color: {getColor(word.status, `textview`)}"
                    id={"word-transcript-" + word.ID}
                >
                    {word.word}
                </span>
            {/each}
        </div>
    </div>
</div>

<div class="manuscript-container">
    <div class="title">Manuskript</div>
    <div class="scroll-area" id="manuscript">
        <div class="content">
            {#each manuscriptWords as word}
                <span
                    style="color: {getColor(word.status, `textview`)}"
                    id={"word-manuscript-" + word.ID}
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
