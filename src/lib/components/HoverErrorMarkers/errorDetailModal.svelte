<script lang="ts">
    import { isDelete, isHover, Position, wordData } from "$lib/errorHoverStore";
    //import { getColor } from "$lib/dataStore";
    import { addComment, getCommentByID } from "./browser";
    import { onMount } from "svelte";

    export let projectName: string;
    export let sessionName: string;
    let text = "";

    onMount(() => {
        wordData.subscribe(() => {
            void (async () => {
                let id = $wordData?.ID ?? 1;
                text = await getCommentByID(projectName, sessionName, id);
            })();
        });
    });

    function calOffset(): number {
        if ($Position.x < 200) return 50;
        else if (window.innerWidth < $Position.x + 200) return 350;
        else return 200;
    }

    async function onSave() {
        await addComment(projectName, sessionName, $wordData.ID, text);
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
    <div class="modal" style="top: {$Position.y}px; left: {$Position.x - calOffset()}px;">
        <div class="property">
            <h1>Transcript word:</h1>
            <p>{$wordData?.word}</p>
        </div>
        <div class="property">
            <h1>Error type:</h1>
            <p>{$wordData?.status}</p>
        </div>
        <div class="property">
            <h1>Timestamps:</h1>
            <p>{$wordData?.start} - {$wordData?.end}</p>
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
        margin: 1em;
    }

    .button {
        padding: 0 20px 0 20px;
        display: flex;
        justify-content: space-between;
    }

    .comment textarea {
        border: 1px solid lightgray;
        border-radius: 10px;
        width: 100%;
        min-height: 100px;
        max-height: 170px;
        height: 160px;
    }
    .save {
        transform: translateX(4.5em);
    }
    .modal {
        position: absolute;
        display: block;
        background: white;
        border: 1px solid #ccc;
        padding: 1em;
        box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.2);
        border-radius: 15px;
        z-index: 999;
        transform: translateY(1.3em);
        width: 400px;
        height: 400px;
    }
</style>
