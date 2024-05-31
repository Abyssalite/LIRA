import type { RequestHandler } from '@sveltejs/kit';
import { promises as fs } from 'fs';
import path from 'path';



//create the uploads directory in the root of the svelte project if it does not exist
const uploadDir = path.join(process.cwd(), 'uploads');
fs.mkdir(uploadDir, { recursive: true });


/**
 * Handles POST requests to /api/v1, saves the file to the uploads directory.
 * 
 * @example to test just send a POST request with a file attached to /api/v1 (e.g. curl -X POST -F "file=@/path/to/file.wav" http://localhost:5173/api/v1) 
 * 
 * @param {Request} the request sent to the server
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request }) => {
	try {
		const contentType: string | null = request.headers.get('content-type');
		if (!contentType || !contentType.startsWith('multipart/form-data')) {
			return new Response('Content-Type muss multipart/form-data sein', { status: 400 });
		}
		const formData = await request.formData();
		const file = formData.get('file') as File;

		//Checks if there is a file 
		if (!file) {
			return new Response('Datei fehlt', { status: 400 });
		}

		const arrayBuffer: ArrayBuffer = await file.arrayBuffer();
		const buffer: Buffer = Buffer.from(arrayBuffer);

		//check if the file is a wav file by checking the buffer
		const isWavFIle: Boolean = buffer.subarray(0, 4).toString() === 'RIFF' && buffer.subarray(8, 12).toString() === 'WAVE';

		console.log(buffer.subarray(0, 4).toString() + buffer.subarray(8, 12).toString());

		if (!isWavFIle && file.name.endsWith('.wav')) {
			return new Response('Die Datei ended auf .wav ist aber keine echte .wav', { status: 400 });
		} else if (!isWavFIle) {
			return new Response('Die Datei ist keine .wav', { status: 400 });
		} else if (isWavFIle && !file.name.endsWith('.wav')) {
			return new Response('Die Datei ist eine .wav, endet aber nicht auf .wav. Überprüfe die Dateiendung', { status: 400 });
		}


		//format file name with timestamp to avoid accidental overwriting. 
		//final file name will be the original file name + timestamp in ISO format with : replaced by -
		const timestamp: string = new Date().toISOString().replace(/:/g, '-');
		const fileNameforSaving: string = file.name.split('.wav')[0] + '-' + timestamp + '.wav';
		const filePath: string = path.join(uploadDir, fileNameforSaving);

		await fs.writeFile(filePath, buffer);

		return new Response(JSON.stringify({ message: 'Gespeichert unter', fileNameforSaving }), {
			status: 200
		});
	} catch (error) {
		console.error('Error:', error);
		return new Response('Internal server error', { status: 500 });
	}

};


/**
 * Handles everything but POST as a fallback
 * 
 * @param {Request} the request sent to the server
 * @returns {Response} the response message
 */
export const fallback: RequestHandler = async ({ request }) => {
	return new Response(`Your ${request.method} request won't be handled. This is an API Endpoint for POST`, { status: 405 });
}