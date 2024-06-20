<script lang="ts">
    import FileUpload from "$lib/components/upload.svelte";
</script>

<!-- AUFNAHMETAG ERSTELLEN-->

<h1><strong>Hier können Sie Dateien hinzufügen</strong> </h1>

<!-- component upload.svelte einbinden -->
<script>
    import FileList from "$lib/components/fileList.svelte";
    import Upload from "$lib/components/upload.svelte";
    
</script>

<FileList />

<Upload />

