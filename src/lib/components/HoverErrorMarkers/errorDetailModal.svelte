<script lang="ts">
    import { isDelete, isHover, modalPosition, wordObj } from "$lib/stores/errorHoverStore";
    import { getColor, type WordData } from "$lib/stores/dataStore";
    import type { AudioRange } from "$lib/stores/audioStore";
    import * as em from "./browser";
    import ErrorDeleteDialog from "$lib/components/Dialogs/errorDeleteDialog.svelte";
    import { showErrorToast } from "$lib/toasts";
    import { addAction, type QueueAction } from "$lib/queueAPI";
    import { onMount } from "svelte";

    export let projectName: string;
    export let sessionName: string;
    let text = "";
    let isCommented = false;
    let isOpen = false;
    let message = "";
    let queue: QueueAction[] = [];
    let wavPath = "";

    onMount(async () => {
        console.log("ON MOUNT");
        console.log("Fetching wavPath for:", { projectName, sessionName });
        try {
            const response = await fetch("/api/v1/getwavpath", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ projectName, sessionName })
            });

            const data = await response.json();
            console.log("API Response:", data);

            if (response.ok) {
                const data = await response.json();
                wavPath = data.wavPath;
                console.log("WavPath successfully fetched:", wavPath);
            } else {
                console.error("Failed to get wav path");
            }
        } catch (error) {
            console.error("Error getting wav path:", error);
        }
    });

    $: if ($wordObj?.ID) {
        void fetchComment($wordObj.ID);
    }

    function isWordData(data: WordData | AudioRange): data is WordData {
        return (data as WordData).word !== undefined;
    }

    /**
     * Fetch comment when hovered on different word.
     */
    async function fetchComment(id: string): Promise<void> {
        try {
            const comment = await em.getCommentByID(projectName, sessionName, id);
            text = comment.comment;
            isCommented = comment.isCommented;

            if (isWordData($wordObj)) message = $wordObj?.word;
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
        if ($modalPosition.x < 200) return $modalPosition.x - 50;
        else if (window.innerWidth < $modalPosition.x + 200) return $modalPosition.x - 350;
        else return $modalPosition.x - 200;
    }

    /**
     * Calculate position of the modal on y axis
     * @returns position in px.
     */
    function calPositionY(): number {
        if ($modalPosition.y < window.innerHeight / 3 || $modalPosition.y > window.innerHeight / 2)
            return window.innerHeight / 3;
        else return $modalPosition.y;
    }

    async function onSave() {
        try {
            if (isCommented) await em.editCommentByID(projectName, sessionName, $wordObj.ID, text);
            else await em.addComment(projectName, sessionName, $wordObj.ID, text);
        } catch (error) {
            console.error(error);
            showErrorToast("Fehler beim Speichern des Wortfehlers");
        }
        text = "";
        isHover.set(false);
    }

    function onCancel() {
        text = "";
        isHover.set(false);
    }

    async function onDelete() {
        text = "";
        try {
            if (isCommented) await em.editCommentByID(projectName, sessionName, $wordObj.ID, text);
            if (isWordData($wordObj))
                await em.removeWordByID(projectName, sessionName, $wordObj.ID, "comparator.json");
            else
                await em.removeWordByID(projectName, sessionName, $wordObj.ID, "audio-errors.json");
        } catch (error) {
            console.error(error);
            showErrorToast("Fehler beim Löschen des Wortfehlers");
        }

        isDelete.set(true);
        isHover.set(false);
    }

    // Adds timestamp to CuttingQueue
    async function onCut() {
        console.log("Aktuelle Werte:", {
            wavPath,
            startTime: $wordObj?.start,
            endTime: $wordObj?.end
        });

        if (!wavPath) {
            console.error("wavPath wurde noch nicht geladen.");
            showErrorToast("wavPath ist nicht verfügbar.");
            return;
        }
        if (!$wordObj?.start || !$wordObj?.end || !wavPath) {
            console.error("Fehlende Felder: startTime, endTime oder wavPath");
            showErrorToast("Fehlende Felder: startTime, endTime oder wavPath");
            return;
        }

        try {
            const action: QueueAction = {
                action: "cut",
                startTime: $wordObj?.start,
                endTime: $wordObj?.end
            };
            console.log("QueueAction: " + action);
            console.log("Timestamp: " + $wordObj?.start + $wordObj?.end);

            const response = await addAction(projectName, sessionName, wavPath, action);
            queue = response.queue;
            console.log("Aktion hinzugefügt:", response);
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

{#if $isHover}
    <div class="modal" style="top: {calPositionY()}px; left: {calPositionX()}px;">
        <div class="property">
            {#if isWordData($wordObj)}
                <h1>Transkriptwort:</h1>
                <p>{message}</p>
            {/if}
        </div>
        <div class="property">
            <h1>Fehlertyp:</h1>
            <p style="color: {getColor($wordObj?.status, `textview`)}">{$wordObj?.status}</p>
        </div>
        <div class="property">
            <h1>Zeitstempel:</h1>
            <p>{formatTime($wordObj?.start ?? 0)} - {formatTime($wordObj?.end ?? 0)}</p>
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
