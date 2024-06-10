<script lang="ts">
    import { createEventDispatcher } from 'svelte';
    import { io } from 'socket.io-client';
  
    const dispatch = createEventDispatcher();
    const socket = io('http://localhost:3000');  // Ensure your server is running on this port
  
    let fileInput: HTMLInputElement;
  
    async function uploadAndStreamFile() {
      const files = fileInput?.files;
      if (!files || files.length === 0) {
        console.error('No file selected');
        return;
      }
  
      const file = files[0];
      const chunkSize = 512 * 1024; // 512 KB
      const reader = new FileReader();
      let offset = 0;
  
      reader.onload = (event) => {
        if (event?.target?.result) {
          socket.emit('audio-chunk', event.target.result);
          offset += chunkSize;
          if (offset < file.size) {
            readNextChunk();
          }
        }
      };
  
      function readNextChunk() {
        const slice = file.slice(offset, offset + chunkSize);
        reader.readAsArrayBuffer(slice);
      }
  
      readNextChunk();
    }
  </script>
  
  <input type="file" bind:this={fileInput} />
  <button on:click={uploadAndStreamFile}>Upload and Stream Audio</button>
  