// import type { PageServerLoad } from './$types'
// import { io } from 'socket.io-client';
// import { readFile } from 'fs/promises';
// import { promises as fs } from 'fs';
// import * as path from 'path';

// export const load: PageServerLoad = async ({ url }) => {
//     let offset: number = 0;
//     // let reader: FileReader = new FileReader();
//     const chunkSize: number = 512 * 1024; // 512 KB
//     const absoluteFilePath = '/Users/kennkaubukowski/Desktop/HTWK/Semester_2/Projektmanagement/buchfunk/uploads/test.mp3';

//     // Function to read a WAV file and convert it to a Buffer
//     async function readWavFile(filePath: string): Promise<Buffer> {
//         const data = await fs.readFile(filePath);
//         return data;
//     }

//     const socket = io('http://localhost:3000'); // Ensure your server is running on this port
//     /**
//      * Handles file upload and streams the audio in chunks to the server.
//     */
//     async function uploadAndStreamFile(): Promise<void> {
//         const fileBuffer: Buffer = await readWavFile(absoluteFilePath);
//         const fileSize = fileBuffer.length;
//         offset = 0;

//         /**
//          * Reads the next chunk of the file.
//         */
//         function readNextChunk(): void {
//             const end = Math.min(offset + chunkSize, fileSize);
//             const chunk = fileBuffer.slice(offset, end);
//             console.log(`Streaming chunk from ${offset} to ${end}`);
//             socket.emit('audio-chunk', chunk);
//             offset = end;
//         }

//         socket.on('request-next-chunk', () => {
//             console.log(`Received request for the next chunk at offset ${offset}`);
//             if (offset < fileSize) {
//                 readNextChunk();
//             } else {
//                 console.log('No more chunks to stream.');
//                 socket.emit('audio-end'); // Signal the end of the file
//             }
//         });

//         console.log('Starting to read the first chunk.');
//         readNextChunk();
//     }

//     uploadAndStreamFile();
// }
