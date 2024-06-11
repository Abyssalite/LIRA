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
    //fs.writeFileSync('/home/joris/Schreibtisch/pages0.txt', pages[0], 'utf8'); // ist leer 
    //fs.writeFileSync('/home/joris/Schreibtisch/pages1.txt', pages[1], 'utf8'); // Titelseite 
    pages[1] = ''; // Entfernt die erste Seite

    // Kopfzeile der Seiten löschen (Notlösung)
    for (let i = 0; i < pages.length; i++) {
        const lines = pages[i].split('\n'); // Teilt jede Seite in Zeilen
        lines.shift(); // Entfernt die erste Zeile (Kopfzeile)
        pages[i] = lines.join('\n'); // Fügt die Zeilen wieder zusammen
    }


/*  Vergleich der ersten Zeilen und dann erst löschen 
    for (let i = 0; i < pages.length; i++) {
        const lines = pages[i].split('\n'); // Teilt jede Seite in Zeilen
        const firstLine = lines[0]; // erste Zeile der Seite
        fs.writeFileSync('/home/joris/Schreibtisch/firstLine41.txt', firstLine, 'utf8');
        const firstLineOther = pages[i + 1].split('\n')[0]; // erste Zeile der anderen Seite
        fs.writeFileSync('/home/joris/Schreibtisch/firstLineOther41.txt', firstLineOther, 'utf8');
        //Vergleich der ersten Zeilen, Seitenzahlen dürfen unterschiedlich sein
        if (firstLine === firstLineOther) {
            pages[i] = ''; // Entfernt die Seite
        }
    }
*/
    text = pages.join('\n\n'); // Fügt die Seiten wieder zusammen

    // hochgestellte Zahlen entfernen
    text = text.replace(/\n\d+/g, '');

    // mehrzeilige Fußnoten entfernen
    text = text.replace(/\n\d+.*\n+.*\n/g, '');

    // Satzzeichen entfernen
    text = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()«»?]/g, "");
    text = text.toLowerCase(); // Konvertiert den Text in Kleinbuchstaben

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