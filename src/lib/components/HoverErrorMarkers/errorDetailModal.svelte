<script lang="ts">
    import { isHover, Position, wordData } from "$lib/errorHoverStore";

    function calOffset(): number {
        if ($Position.x < 200) return 50;
        else if (window.innerWidth < $Position.x + 200) return 350;
        else return 200;
    }

    function onCancel() {
        isHover.set(false);
    }
</script>

<div
    class="modal {$isHover ? "open" : ""}"
    style="top: {$Position.y}px; left: {$Position.x - calOffset()}px;"
>
    <ul>
        <li>{$wordData?.word}</li>
        <li>{$wordData?.start}</li>
        <li>{$wordData?.status}</li>
    </ul>
    <button on:click={onCancel}>Close</button>
</div>

<style>
    .modal {
        position: absolute;
        display: none;
        background: white;
        border: 1px solid #ccc;
        padding: 8px;
        box-shadow: 0px 4px 8px rgba(0, 0, 0, 0.2);
        border-radius: 15px;
        z-index: 999;
        transform: translateY(1.3em);
        width: 400px;
        height: 400px;
    }
    .modal.open {
        display: block;
    }
</style>
