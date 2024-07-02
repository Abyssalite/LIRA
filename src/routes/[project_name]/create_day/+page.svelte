<!-- component upload.svelte einbinden -->
<script lang="ts">
    import FileList from "$lib/components/fileList.svelte";
    import Upload from "$lib/components/upload.svelte";
    import { page } from "$app/stores";
</script>

{JSON.stringify($page.params)}
<h1><strong>Hier können Sie Dateien hinzufügen</strong></h1>

<FileList projectName={$page.params.project_name} />
<Upload projectName={$page.params.project_name} />
