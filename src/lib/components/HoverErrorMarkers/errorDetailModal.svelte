<!--
    `This Svelte @component` displays a `modal` with `error details` when `hovered` over an `error marker`.

- **Props:**
    - `filePath` (`string`): The `path` of the `file` associated with the `error`.

    **Reactive Variables:**
    - `project` (`string`): The `project name` from the `page store`.
    - `session` (`string`): The `audio session ID` from the `page store`.
    - `text` (`string`): The `comment text` for the `error`.
    - `isOpen` (`boolean`): Indicates if the `delete dialog` is open.
    - `message` (`string`): The `message` displayed in the `modal`.
    - `isHover` (`boolean`): Indicates if the `modal` should be displayed.
    - `modalPosition` (`MousePosition`): The `position` of the `modal` on the `screen`.
    - `wordObj` (`WordData | AudioRange`): The `data object` for the `word` or `audio range`.
    - `commentModal` (`HTMLDivElement`): The `HTML element` for the `comment modal`.
    - `queue` (`QueueAction[]`): The `queue` of `actions`.
    - `wavPath` (`string | null`): The `path` to the `WAV file`.

    **Functions:**
    - `onMount`: Fetches the `WAV path` when the `component` is mounted.
    - `isWordData(data)`: `Type guard` to check if the `data` is of `type WordData`.
    - `fetchComment(id)`: Retrieves the `comment` for the given `word ID`.
    - `calPositionX()`: Calculates the `X position` of the `modal`.
    - `calPositionY()`: Calculates the `Y position` of the `modal`.
    - `onSave()`: Saves the `comment` for the `word`.
    - `onCancel()`: Cancels `comment editing`.
    - `onDelete()`: Deletes the `comment` and the `word`.
    - `onCut()`: Adds a `cut action` to the `queue`.
    - `formatTime(time)`: Formats `time` in `HH:MM:SS format`.

    **Styles:**
    - `.property`: `Styles` for the `property rows`.
    - `.property h1`: `Styles` for the `property headers`.
    - `.property p`: `Styles` for the `property paragraphs`.
    - `.comment`: `Styles` for the `comment section`.
    - `.comment h1`: `Styles` for the `comment header`.
    - `.comment textarea`: `Styles` for the `comment textarea`.
    - `.modal.open`: `Styles` for the `open modal`.
    - `.modal`: `Styles` for the `modal` when it is `closed`.
-->

<script lang="ts">
    import { deleteTuple, hoverTuple, type MousePosition } from "$lib/stores/errorHoverStore";
    import { getColor, type WordData } from "$lib/stores/dataStore";
    import type { AudioRange } from "$lib/stores/audioStore";
    import * as em from "./browser";
    import ErrorDeleteDialog from "$lib/components/Dialogs/errorDeleteDialog.svelte";
    import { showErrorToast } from "$lib/toasts";
    import { addAction, type QueueAction } from "$lib/queueAPI";
    import { onMount } from "svelte";
    import { page } from "$app/stores";

    let project = $page.params.project_name;
    let session = $page.params.audio_id;
    export let filePath: string;
    let text = "";
    let isOpen = false;
    let message = "";
    let isHover = false;
    let modalPosition: MousePosition;
    let wordObj: WordData | AudioRange;
    let commentModal: HTMLDivElement;
    let queue: QueueAction[] = [];
    let wavPath: string | null = null;

    onMount(async () => {
        //console.log("ON MOUNT");
        //console.log("(BEFORE FETCH - Fetching wavPath for:", { project, session });

        try {
            const response = await fetch("/api/v1/getwavpath", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ project, session })
            });

            const data = await response.json();
            //console.log("API Response:", data);
            wavPath = data.wavPath;
            //console.log("Wav Path: ", data.wavPath);
        } catch (error) {
            console.error("Error getting wav path:", error);
            console.error("Error getting queue:", queue); // Nutzung von Queue weil Lint
        }

        //console.log("(AFTER FETCH - Fetching wavPath for:", { project, session });
    });

    $: if ($hoverTuple) {
        message = "";
        isHover = $hoverTuple[0];
        modalPosition = $hoverTuple[1];
        wordObj = $hoverTuple[2];
        void fetchComment(wordObj.ID);
    }

    function isWordData(data: WordData | AudioRange): data is WordData {
        return (data as WordData).word !== undefined;
    }

    /**
     * Fetch comment when hovered on different word.
     */
    async function fetchComment(id: string): Promise<void> {
        try {
            const comment = await em.getCommentByID(id);
            text = comment.comment;

            if (isWordData(wordObj)) message = wordObj?.word;
            else message = "Audio error";
        } catch (error) {
            console.error(error);
        }
    }

    /**
     * Calculate position of the modal on x axis
     * @returns position in px.
     */
    function calPositionX(): number {
        if (modalPosition.x < 200) return modalPosition.x - 50;
        else if (window.innerWidth < modalPosition.x + 200) return modalPosition.x - 350;
        else return modalPosition.x - 200;
    }

    /**
     * Calculate position of the modal on y axis
     * @returns position in px.
     */
    function calPositionY(): number {
        if (modalPosition.y < window.innerHeight / 3 || modalPosition.y > window.innerHeight / 2)
            return window.innerHeight / 3;
        else return modalPosition.y;
    }

    async function onSave() {
        try {
            await em.addCommentByID(filePath, wordObj.ID, text);
        } catch (error) {
            console.error(error);
            showErrorToast("Fehler beim Speichern des Wortfehlers");
        }
        text = "";
        hoverTuple.set([false, { x: 0, y: 0 }, {} as WordData | AudioRange]);
    }

    function onCancel() {
        text = "";
        hoverTuple.set([false, { x: 0, y: 0 }, {} as WordData | AudioRange]);
    }

    async function onDelete() {
        try {
            await em.removeCommentByID(filePath, wordObj.ID);
            if (isWordData(wordObj))
                await em.removeWordByID(filePath, wordObj.ID, "comparator.json");
            else await em.removeWordByID(filePath, wordObj.ID, "audio-errors.json");
        } catch (error) {
            console.error(error);
            showErrorToast("Fehler beim Löschen des Wortfehlers");
        }

        text = "";
        hoverTuple.set([false, { x: 0, y: 0 }, {} as WordData | AudioRange]);
        deleteTuple.set([true, wordObj.ID]);
    }

    // Adds timestamp to CuttingQueue
    async function onCut() {
        console.log("Aktuelle Werte:", {
            wavPath,
            startTime: wordObj?.start,
            endTime: wordObj?.end
        });

        if (!wavPath) {
            console.error("wavPath wurde noch nicht geladen.");
            showErrorToast("wavPath ist nicht verfügbar.");
            return;
        }
        if (!wordObj?.start || !wordObj?.end || !wavPath) {
            console.error("Fehlende Felder: startTime, endTime oder wavPath");
            showErrorToast("Fehlende Felder: startTime, endTime oder wavPath");
            return;
        }

        try {
            const action: QueueAction = {
                action: "cut",
                startTime: wordObj?.start,
                endTime: wordObj?.end
            };
            //console.log("QueueAction: " + action);
            //console.log("Timestamp: " + wordObj?.start + wordObj?.end);

            const response = await addAction(project, session, wavPath, action);
            queue = response.queue;
            //console.log("Aktion hinzugefügt:", response);
        } catch (error) {
            console.error("Fehler beim Hinzufügen der Aktion:", error);
            showErrorToast("Fehler beim Ausschneiden des Fehlers");
        }
    }

    function formatTime(time: number): string {
        const hours = Math.floor(time / 3600)
            .toString()
            .padStart(2, "0");
        const minutes = Math.floor((time % 3600) / 60)
            .toString()
            .padStart(2, "0");
        const seconds = Math.floor(time % 60)
            .toString()
            .padStart(2, "0");
        return `${hours}:${minutes}:${seconds}`;
    }
</script>

<div
    class="modal {isHover ? 'open' : ''}"
    style={isHover ? `top: ${calPositionY()}px; left: ${calPositionX()}px;` : ""}
    bind:this={commentModal}
>
    <div class="property">
        {#if isWordData(wordObj)}
            <h1>Transkriptwort:</h1>
            <p>{message}</p>
        {/if}
    </div>
    <div class="property">
        <h1>Fehlertyp:</h1>
        <p style="color: {getColor(wordObj?.status, `textview`)}">{wordObj?.status}</p>
    </div>
    <div class="property">
        <h1>Zeitstempel:</h1>
        <p>{formatTime(wordObj?.start ?? 0)} - {formatTime(wordObj?.end ?? 0)}</p>
    </div>
    <div class="comment">
        <h1>Kommentar</h1>
        <textarea bind:value={text} placeholder=" Geben Sie hier Ihren Kommentar ein ..."
        ></textarea>
    </div>
    <ErrorDeleteDialog
        bind:message
        bind:isOpen
        on:delete={onDelete}
        on:save={onSave}
        on:cancel={onCancel}
        on:cut={onCut}
    />
</div>

<style>
    .property {
        display: flex;
        flex-direction: row;
        margin: 1em 0 1em 0;
    }
    .property h1 {
        font-weight: bold;
        font-size: 1em;
        width: 10em;
        margin-right: 1em;
    }

    .property p {
        text-align: left;
    }

    .comment {
        display: flex;
        flex-direction: column;
        margin: 1em 0 0.8em 0;
    }

    .comment h1 {
        margin: 0 0 0.5em 0;
    }

    .comment textarea {
        border: 1px solid lightgray;
        border-radius: 10px;
        width: 100%;
        min-height: 50px;
        max-height: 160px;
        height: 50px;
    }

    .modal.open {
        position: absolute;
        display: block;
        background: white;
        border: 1px solid #ccc;
        padding: 0.5em 2em 1em 2em;
        box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.2);
        border-radius: 14px;
        z-index: 10;
        transform: translateY(1.3em);
        width: 400px;
        max-height: auto;
    }

    .modal {
        display: none;
    }
</style>
