<!-- +error.svelte -->
<script>
    import { page } from "$app/stores";
</script>

{#if $page.status === 404}
    <h1>Fehler</h1>
    <p>Du befindest dich in keinem Projekt und keiner Sitzung.</p>
    <a href="/" class="btn-back">Zurück zur Startseite</a>
{:else if $page.status === 500}
    <h1>Internal error: {JSON.stringify($page)}</h1>
{/if}

<style>
    h1 {
        font-size: 2rem;
        color: #f97316;
        margin-bottom: 1rem;
    }

    p {
        font-size: 1.2rem;
        color: #555;
        margin-bottom: 1.5rem;
    }

    .btn-back {
        background-color: #c7c6c6;
        color: white;
        font-weight: bold;
        padding: 0.5rem 1rem;
        border-radius: 4px;
        text-decoration: none;
        text-align: center;
        display: inline-block;
    }

    .btn-back:hover {
        background-color: #f97316;
    }
</style>
