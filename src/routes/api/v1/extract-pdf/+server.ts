import type { RequestHandler } from '@sveltejs/kit';
import pdfParse from 'pdf-parse';
import fs from 'fs';

export const POST: RequestHandler = async ({ request }) => {
    const data = await request.formData();
    const file = data.get('file') as File;

    if (!file) {
        return {
            status: 400,
            body: { error: 'File not provided' },
            headers: {'Content-Type': 'application/json'}
        };
    }

    const buffer: ArrayBuffer = await file.arrayBuffer();
    const dataBuffer: Buffer = Buffer.from(buffer);

    try {
        const pdfData = await pdfParse(dataBuffer);
        let text = pdfData.text;
        // Text unbearbeitet speichern
        fs.writeFileSync('/home/joris/Schreibtisch/unbearbeitet.txt', text, 'utf8');

        const pages = text.split('\n\n'); // Teilt den Text in Seiten
        for (let i = 0; i < pages.length; i++) {
            const lines = pages[i].split('\n'); // Teilt jede Seite in Zeilen
            lines.shift(); // Entfernt die erste Zeile (Kopfzeile)
            //lines.pop(); // Entfernt die letzte Zeile (Fußzeile)
            pages[i] = lines.join('\n'); // Fügt die Zeilen wieder zusammen
        }
        text = pages.join('\n\n'); // Fügt die Seiten wieder zusammen
        
        // Satzzeichen entfernen
        text = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()«»?]/g, "");
        text = text.toLowerCase(); // Konvertiert den Text in Kleinbuchstaben

        fs.writeFileSync('/home/joris/Schreibtisch/output8.txt', text, 'utf8');
        return {
            status: 200,
            body: JSON.stringify({text: pdfData.text}),
            headers: {'Content-Type': 'application/json'} // add headers if needed
        };
    } catch (error) {
        return {
            status: 500,
            body: JSON.stringify({ error: 'Failed to parse PDF' }),
            headers: {'Content-Type': 'application/json'} // add headers if needed
        };
    }

    return {
        status: 200,
        body: String(""),
        headers: {'Content-Type': 'application/json'}
    };
}

// npm run dev
// Postman -> POST -> Body -> form-data -> key: file, value: select file -> url: http://localhost:5173/api/v1/extract-pdfl: 
// oder 
// extra Terminal: 
// curl -X POST -F "file=@path/to/your/file.pdf" http://localhost:5173/api/v1/extract-pdf (bei Linux: curl -X POST -F "file=@/path/to/your/file.pdf" http://localhost:5173/api/v1/extract-pdf)
// Beispiel: curl -X POST -F "file=@home/joris/Schreibtisch/B3.pdf" http://localhost:5173/api/v1/extract-pdf

// Fehlermedlung: Cross-site POST form submissions are forbidden mit csrf behoben 
// wenn Error, in node_modules -> pdf-parse -> index.js ändern in: let isDebugMode = false;

// PDF Services API oder PDFTron für mehr Funktionen