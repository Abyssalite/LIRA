<script lang="ts">
  import { createEventDispatcher, onMount } from 'svelte';
  import { io } from 'socket.io-client';

  export let audioUrl: string;

  const dispatch = createEventDispatcher();
  const socket = io('http://localhost:3000'); // Enssure your server is running on this port

  let reader: FileReader;
  let offset: number = 0;
  const chunkSize: number = 512 * 1024; // 512 KB

  async function uploadAndStreamFile(): Promise<void> {
    const response = await fetch(audioUrl);
    if (!response.ok) {
      console.error(`Failed to fetch audio file: ${response.statusText}`);
      return;
    }
    const fileBlob = await response.blob();
    const file = new File([fileBlob], 'file.webm', { type: 'audio/webm' });

    reader = new FileReader();
    offset = 0;

    reader.onload = (event: ProgressEvent<FileReader>): void => {
      if (event?.target?.result) {
        console.log(`Streaming chunk from ${offset} to ${offset + chunkSize}`);
        socket.emit('audio-chunk', event.target.result);
        offset += chunkSize;
        if (offset < file.size) {
          readNextChunk();
        } else {
          console.log('Finished streaming the entire file.');
          socket.emit('audio-end'); // Signal the end of the file
        }
      }
    };

    function readNextChunk(): void {
      const slice: Blob = file.slice(offset, offset + chunkSize);
      reader.readAsArrayBuffer(slice);
    }

    socket.on('request-next-chunk', () => {
      console.log(`Received request for the next chunk at offset ${offset}`);
      if (offset < file.size) {
        readNextChunk();
      } else {
        console.log('No more chunks to stream.');
        socket.emit('audio-end'); // Signal the end of the file
      }
    });

    console.log('Starting to read the first chunk.');
    readNextChunk();
  }

  onMount(() => {
    if (audioUrl) {
      uploadAndStreamFile();
    }
  });
</script>
