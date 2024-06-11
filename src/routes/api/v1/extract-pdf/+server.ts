import type { RequestHandler } from '@sveltejs/kit';
import pdfParse from 'pdf-parse';
import fs from 'fs';
import { json } from '@sveltejs/kit';

export const POST: RequestHandler = async ({ request }) => {
    const data = await request.formData();
    const file = data.get('file') as File;

    if (!file) {
        return json({ error: 'No file provided' }, { status: 400 });
    }

    const buffer: ArrayBuffer = await file.arrayBuffer();
    const dataBuffer: Buffer = Buffer.from(buffer);

    const pdfData = await pdfParse(dataBuffer);
    let text = pdfData.text;

    // Text bearbeiten
    // erste Seite der PDF löschen
    const pages = text.split('\n\n'); // Teilt den Text in Seiten
    // pages[0] ist leer 
    // pages[1] ist Titelseite 
    pages[1] = ''; // Entfernt die erste Seite

    // Erkennen der Kopfzeile auf der zweiten Seite (erste Inhaltsseite)
    let firstLine = pages[2].split('\n')[0].replace(/\s/g, '').replace(/\d/g, '');

    // Kopfzeilen entfernen
    for (let i = 2; i < pages.length; i++) {
        const lines = pages[i].split('\n');
        let currentLine = lines[0].replace(/\s/g, '').replace(/\d/g, '');
        if (firstLine === currentLine) {
            lines.shift(); // Entferne die Kopfzeile
        }
        pages[i] = lines.join('\n');
    }
    text = pages.join('\n\n'); // Fügt die Seiten wieder zusammen

    // hochgestellte Zahlen entfernen
    text = text.replace(/\n\d+/g, "");

    // mehrzeilige Fußnoten entfernen
    text = text.replace(/\n\d+.*\n+.*\n/g, ''); 

    // Satzzeichen entfernen
    text = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()«»?]/g, "");

    // Konvertiert den Text in Kleinbuchstaben
    text = text.toLowerCase();

    fs.writeFileSync('/home/joris/Schreibtisch/output.txt', text, 'utf8');
    return json({ text });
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