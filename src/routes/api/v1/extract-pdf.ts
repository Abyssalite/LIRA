import type { RequestHandler } from '@sveltejs/kit';
import pdfParse from 'pdf-parse';

export const POST: RequestHandler = async ({ request }) => {
    const data = await request.formData();
    const file = data.get('file') as File;

    if (!file) {
        return {
            status: 400,
            body: { error: 'File not provided' }
        };
    }

    const buffer: ArrayBuffer = await file.arrayBuffer();
    const dataBuffer: Buffer = Buffer.from(buffer);

    try {
        const pdfData = await pdfParse(dataBuffer);
        return {
            body: { text: pdfData.text }
        };
    } catch (error) {
        return {
            status: 500,
            body: { error: 'Failed to parse PDF' }
        };
    }
}
// npm run dev
// extra Terminal: 
// curl -X POST -F "file=@path/to/your/file.pdf" http://localhost:5173/api/v1/extract-text (bei Linux: curl -X POST -F "file=@/home/joris/Downloads/ColorGradinginDaVinciResolve18.pdf" http://localhost:5173/api/v1/extract-text)
// curl -X POST -F "file=@home/joris/Schreibtisch/B3.pdf" http://localhost:5173/api/v1/extract-text
// Fehlermedlung: Cross-site POST form submissions are forbidden