<script lang="ts">
    import { createEventDispatcher } from 'svelte'; // Import createEventDispatcher from Svelte
    import { io } from 'socket.io-client'; // Import io from socket.io-client to establish socket connections
  
    // Create an event dispatcher to send custom events
    const dispatch = createEventDispatcher();
    // Initialize a socket connection to the server running on localhost:3000
    const socket = io('http://localhost:3000'); 
  
    let fileInput: HTMLInputElement | null = null; // Reference to the file input element
    let reader: FileReader; // FileReader instance to read file content
    let offset: number = 0; // Current offset in the file being read
    const chunkSize: number = 512 * 1024; // Size of each chunk to read, 512 KB
  
    /**
     * Handles file upload and streams the audio in chunks to the server.
     */
    async function uploadAndStreamFile(): Promise<void> {
      // Check if a file is selected
      if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
        console.error('No file selected'); // Log error if no file is selected
        return; // Exit the function
      }
  
      const file: File = fileInput.files[0]; // Get the first selected file
      reader = new FileReader(); // Create a new FileReader instance
      offset = 0; // Reset the offset
  
      // Define the onload event handler for the FileReader
      reader.onload = (event: ProgressEvent<FileReader>): void => {
        if (event?.target?.result) {
          console.log(`Streaming chunk from ${offset} to ${offset + chunkSize}`); // Log the chunk being streamed
          socket.emit('audio-chunk', event.target.result); // Emit the chunk to the server
          offset += chunkSize; // Update the offset for the next chunk
          if (offset < file.size) {
            readNextChunk(); // Read the next chunk if there is more to read
          } else {
            console.log('Finished streaming the entire file.'); // Log completion
            socket.emit('audio-end'); // Signal the end of the file
          }
        }
      };
  
      /**
       * Reads the next chunk of the file.
       */
      console.log('Check');
      function readNextChunk(): void {
        const slice: Blob = file.slice(offset, offset + chunkSize); // Get the next chunk of the file
        reader.readAsArrayBuffer(slice); // Read the chunk as an ArrayBuffer
      }
  
      // Listen for the 'request-next-chunk' event from the server
      socket.on('request-next-chunk', () => {
        console.log(`Received request for the next chunk at offset ${offset}`); // Log the request for the next chunk
        if (offset < file.size) {
          readNextChunk(); // Read the next chunk if there is more to read
        } else {
          console.log('No more chunks to stream.'); // Log if no more chunks are left
          socket.emit('audio-end'); // Signal the end of the file
        }
      });
  
      console.log('Starting to read the first chunk.'); // Log the start of the process
      readNextChunk(); // Read the first chunk
    }
  </script>
  
  <!--
    @component
    This component uploads a audio file in chunks using the Web RTC API.
    -->
  
  <!-- File input for selecting the file to upload -->
  <input type="file" bind:this={fileInput} />
  <!-- Button to start the upload and streaming process -->
  <button on:click={uploadAndStreamFile}>Upload and Stream Audio</button>
  