<!-- <script lang="ts">
  import { createEventDispatcher, onMount } from "svelte";
  import { io, Socket } from "socket.io-client";

  export let audioUrl: string;

  const dispatch = createEventDispatcher();
  const socket: Socket = io("http://localhost:3000"); // Ensure your server is running on this port

  let reader: FileReader;
  let offset: number = 0;
  const chunkSize: number = 512 * 1024; // 512 KB

  /**
   * Fetches the audio file from the given URL, reads it in chunks, and streams it to the server.
   * @returns A promise that resolves when the entire file has been streamed.
   */
  async function uploadAndStreamFile(): Promise<void> {
    try {
      const response: Response = await fetch(audioUrl);
      if (!response.ok) {
        console.error(`Failed to fetch audio file: ${response.statusText}`);
        return;
      }
      const fileBlob: Blob = await response.blob();
      const file: File = new File([fileBlob], "file.webm", { type: "audio/webm" });

      reader = new FileReader();
      offset = 0;

      reader.onload = (event: ProgressEvent<FileReader>): void => {
        if (event?.target?.result) {
          console.log(`Streaming chunk from ${offset} to ${offset + chunkSize}`);
          socket.emit("audio-chunk", event.target.result);
          offset += chunkSize;
          if (offset < file.size) {
            readNextChunk();
          } else {
            console.log("Finished streaming the entire file.");
            socket.emit("audio-end"); // Signal the end of the file
          }
        }
      };

      /**
       * Reads the next chunk of the file and triggers the reader's onload event.
       */
      function readNextChunk(): void {
        const slice: Blob = file.slice(offset, offset + chunkSize);
        reader.readAsArrayBuffer(slice);
      }

      socket.on("request-next-chunk", () => {
        console.log(`Received request for the next chunk at offset ${offset}`);
        if (offset < file.size) {
          readNextChunk();
        } else {
          console.log("No more chunks to stream.");
          socket.emit("audio-end"); // Signal the end of the file
        }
      });

      console.log("Starting to read the first chunk.");
      readNextChunk();
    } catch (error) {
      console.error(`Error occurred while uploading and streaming file: ${error}`);
    }
  }

  /**
   * Initializes the upload and streaming process when the component is mounted.
   */
  onMount(() => {
    if (audioUrl) {
      uploadAndStreamFile();
    }
  });
</script>

<!--
@component
StreamAudio Component
This component uploads and streams an audio file to the server in chunks via socket.io.
-->

<style>
  /* Add any relevant styles here */
</style> -->
