<h1><strong>Hier können Sie Dateien hinzufügen</strong></h1>

<!-- component upload.svelte einbinden -->
<script lang="ts">
    // @ts-nocheck

    import FileList from "$lib/components/fileList.svelte";
    import Upload from "$lib/components/upload.svelte";
    import { page } from "$app/stores";
</script>

<FileList projectName={$page.params.project_name} />
<Upload projectName={$page.params.project_name} />
