<script lang="ts">
    import { isDelete, isHover, modalPosition, wordObj } from "$lib/errorHoverStore";
    //import { getColor } from "$lib/dataStore";
    import { addComment, getCommentByID, editCommentByID } from "./browser";

    export let projectName: string;
    export let sessionName: string;
    let text = "";
    let isCommented = false;

    $: if ($wordObj?.ID) {
        void fetchComment($wordObj.ID);
    }

    async function fetchComment(id: number): Promise<void> {
        try {
            text = (await getCommentByID(projectName, sessionName, id)).comment;
            isCommented = (await getCommentByID(projectName, sessionName, id)).isCommented;
        } catch (error) {
            console.error("Failed to fetch comment:", error);
        }
    }

    function calPositionX(): number {
        if ($modalPosition.x < 200) return $modalPosition.x - 50;
        else if (window.innerWidth < $modalPosition.x + 200) return $modalPosition.x - 350;
        else return $modalPosition.x - 200;
    }

    function calPositionY(): number {
        if ($modalPosition.y < window.innerHeight / 3 || $modalPosition.y > window.innerHeight / 2)
            return window.innerHeight / 3;
        else return $modalPosition.y;
    }

    async function onSave() {
        if (isCommented) await editCommentByID(projectName, sessionName, $wordObj.ID, text);
        else await addComment(projectName, sessionName, $wordObj.ID, text);

        text = "";
        isHover.set(false);
    }

    function onCancel() {
        text = "";
        isHover.set(false);
    }

    function onDelete() {
        text = "";
        isDelete.set(true);
        isHover.set(false);
    }
</script>

{#if $isHover}
    <div class="modal" style="top: {calPositionY()}px; left: {calPositionX()}px;">
        <div class="property">
            <h1>Transcript word:</h1>
            <p>{$wordObj?.word}</p>
        </div>
        <div class="property">
            <h1>Error type:</h1>
            <p>{$wordObj?.status}</p>
        </div>
        <div class="property">
            <h1>Timestamps:</h1>
            <p>{$wordObj?.start} - {$wordObj?.end}</p>
        </div>
        <div class="comment">
            <h1>Comment</h1>
            <textarea bind:value={text} placeholder="Type your comment here..."></textarea>
        </div>

        <div class="button">
            <button on:click={onDelete}>Remove</button>

            <button class="save" on:click={onSave}>Save</button>
            <button on:click={onCancel}>Cancel</button>
        </div>
    </div>
{/if}

<style>
    .property {
        display: flex;
        flex-direction: row;
        margin: 1em;
    }
    .property h1 {
        font-weight: bold;
        font-size: 1em;
        width: 10em;
    }

    .comment {
        display: flex;
        flex-direction: column;
        margin: 1em 1em 0.6em 1em;
    }

    .button {
        padding: 0 20px 0 20px;
        display: flex;
        position: absolute;
        bottom: 0.8em;
    }
    .button button {
        border-radius: 5px;
        background-color: beige;
        padding: 5px;
    }
    .save {
        margin-left: 8em;
        margin-right: 1.6em;
    }

    .comment textarea {
        border: 1px solid lightgray;
        border-radius: 10px;
        width: 100%;
        min-height: 100px;
        max-height: 175px;
        height: 160px;
    }

    .modal {
        position: absolute;
        display: block;
        background: white;
        border: 1px solid #ccc;
        padding: 0.5em 1em 1em 1em;
        box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.2);
        border-radius: 15px;
        z-index: 999;
        transform: translateY(1.3em);
        width: 400px;
        height: 400px;
    }
</style>
