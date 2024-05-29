import type { RequestHandler } from '@sveltejs/kit';
import { promises as fs } from 'fs';
import path from 'path';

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
        if (!file) {
            return new Response('Datei fehlt', { status: 400 });
        }
		if (!file.name.endsWith('.wav')) {
			return new Response('Nur wav dateien bitte', { status: 400 });
		}

		const arrayBuffer = await file.arrayBuffer();
		const buffer = Buffer.from(arrayBuffer);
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
