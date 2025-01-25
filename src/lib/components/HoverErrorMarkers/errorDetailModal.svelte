<!--
    "This Svelte @component displays a modal with error details when hovered over an error marker. 
    The modal includes a comment section where users can edit or delete comments. 
    The component also provides functions to save, cancel, delete, and cut comments. 
    The modal's position is calculated based on the screen position of the error marker."
-->

<script lang="ts">
    import { deleteTuple, hoverTuple, type MousePosition } from "$lib/stores/errorHoverStore";
    import { getColor, type WordData } from "$lib/stores/dataStore";
    import type { AudioRange } from "$lib/stores/audioStore";
    import * as em from "./browser";
    import ErrorDeleteDialog from "$lib/components/Dialogs/errorDeleteDialog.svelte";
    import { showErrorToast, showInfoToast } from "$lib/toasts";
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
    let queue: QueueAction[] = [];
    let wavPath: string | null = null;

    /**
     * Executes on component mount to fetch the wav path from the server.
     * Uses the project and session data for the request payload.
     */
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
        if (isHover) void fetchComment(wordObj.ID);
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
        return window.innerHeight / 2.8;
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

    async function onCut() {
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
            const response = await addAction(project, session, wavPath, action);
            console.log("Final Response von addAction:", response);
            console.log("actionExists im Response:", response.actionExists);
            console.log("Typ von actionExists:", typeof response.actionExists);

            if (response.actionExists === true) {
                console.log("TOASTAction already exists in the queue:", action);
                showInfoToast("Aktion bereits in der Warteschlange vorhanden"); // Not working
            } else {
                queue = response.queue;
                showInfoToast(`${queue[queue.length - 1].action} hinzugefügt`);
            }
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

{#if isHover}
    <div
        class="modal"
        style={isHover ? `top: ${calPositionY()}px; left: ${calPositionX()}px;` : ""}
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
{/if}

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

    .modal {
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
</style>
