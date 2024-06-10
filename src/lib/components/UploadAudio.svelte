<script lang="ts">
    import { createEventDispatcher } from 'svelte';
    import { io } from 'socket.io-client';
  
    const dispatch = createEventDispatcher();
    const socket = io('http://localhost:3000'); // Ensure your server is running on this port
  
    let fileInput: HTMLInputElement | null = null;
    let reader: FileReader;
    let offset: number = 0;
    const chunkSize: number = 512 * 1024; // 512 KB
  
    /**
     * Handles file upload and streams the audio in chunks to the server.
     */
    async function uploadAndStreamFile(): Promise<void> {
      if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        console.error('No file selected');
        return;
      }
  
      const file: File = fileInput.files[0];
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
  
      /**
       * Reads the next chunk of the file.
       */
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
  </script>
  
  <input type="file" bind:this={fileInput} />
  <button on:click={uploadAndStreamFile}>Upload and Stream Audio</button>
  