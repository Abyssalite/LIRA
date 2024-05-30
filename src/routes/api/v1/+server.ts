import type { RequestHandler } from '@sveltejs/kit';
import { promises as fs } from 'fs';
import path from 'path';
import { fileTypeFromBuffer } from 'file-type';

//type definition for the result of the file type check
type FileTypeResult = { ext: string; mime: string; };

const uploadDir = path.join(process.cwd(), 'uploads');
fs.mkdir(uploadDir, { recursive: true });
/**
 * Handles POST requests to /api/v1, saves the file to the uploads directory.
 * 
 * @remarks to test just send a POST request with a file attached to /api/v1 (e.g. curl -X POST -F "file=@/path/to/file.wav" http://localhost:5173/api/v1)
 * 
 * @param {Request} the request sent to the server
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request }) => {
	try {
		const contentType = request.headers.get('content-type');
		console.log(contentType);
		if (!contentType || !contentType.startsWith('multipart/form-data')) {
			return new Response('Content-Type muss multipart/form-data sein', { status: 400 });
		}
		const formData = await request.formData();
		const file = formData.get('file') as File;
		//Checks if there is a file 
		if (!file) {
			return new Response('Datei fehlt', { status: 400 });
		}
		
		const arrayBuffer = await file.arrayBuffer(); 
		const buffer = Buffer.from(arrayBuffer);
		
		//Checks if the file is actually a legit wav file
		try {
			const message = await fileTypeFromBuffer(buffer) as FileTypeResult;
			const { ext } = message;
			if (ext !== "wav") {
				return new Response('Bitte wav datei!', { status: 400 });
			}
		} catch (error) {
			console.log(error);
			return new Response('Datei kaputt!', { status: 400 });
		}
		
		//15GB
		if(file.size >= 16106127360 ){
			return new Response('Datei zu groß!', {status: 413})
		};

		/*  
			format file name with timestamp to avoid accidental overwriting. 
			final file name will be the original file name + timestamp in ISO format with : replaced by -
		*/
		const timestamp = new Date().toISOString().replace(/:/g, '-');
		const fileNameforSaving = file.name.split('.wav')[0] + '-' + timestamp + '.wav';
		const filePath = path.join(uploadDir, fileNameforSaving);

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
	return new Response(" Your request:" +  request + "wont be handled. This is an API Endpoint for POST", { status: 405 });
}