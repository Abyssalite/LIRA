import { json } from '@sveltejs/kit';
import { getDocument } from 'pdfjs-dist';
import { promises as fs } from 'fs';
import path from 'path';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import { page } from '$app/stores';

export async function POST({ request }: { request: Request}) {
    const data = await request.formData();
    const file = data.get('file') as File;

    if (!file) {
        return json({ error: 'No file provided' }, { status: 400 });
    }

    // Temporäre Datei speichern
    const filePath = path.join('/tmp', file.name);
    await fs.writeFile(filePath, Buffer.from(await file.arrayBuffer()));

    const pdf = await getDocument(filePath).promise;

    const pdfData = await pdf.getMetadata();
    console.log("pdfDate" + pdfData);

    const pageOne = await pdf.getPage(1);
    const textContent = await pageOne.getTextContent();
    console.log("textContent" + textContent);

    const pageInfo = await pdf.getOutline();
    console.log("pageInfo" + pageInfo);

    const numPages = pdf.numPages;
    console.log("numPages" + numPages);

    const pageInfo2 = pageOne.view;
    console.log("pageInfo2" + pageInfo2);

    let text = '';

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
            .filter((item): item is TextItem => 'str' in item)
            .map(item => item.str)
            .join('\n');

        // Titelseite entfernen
        if (i !== 1) {
            text += filterText(pageText, i);
        }
    }

    // Satzzeichen entfernen
    text = text.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()«»?]/g, "");
    text = text.toLowerCase(); // Konvertiert den Text in Kleinbuchstaben

    // Temporäre Datei löschen
    await fs.unlink(filePath);
    fs.writeFile('/home/joris/Schreibtisch/test2.txt', text, 'utf8'); // für Testzwecke, kann auskommentiert werden
    return json({ text });

}

// Kopfzeile und Fußzeile entfernen
function filterText(text: string, pageIndex: number) {
    const lines = text.split('\n');
    const cleanedLines = lines.filter(line => !isPagenumber(line));
    return cleanedLines.filter(line => !isFooter(line)).join('\n');
}

function isPagenumber(line: string) {
    return /^\s*Seite\s+\d+/i.test(line);
}

function isFooter(line: string) {
    return /^\s*Fußnote\s*\d+:/i.test(line);
}
