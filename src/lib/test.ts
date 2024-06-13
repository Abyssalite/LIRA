// test.ts

import type { ProjectDetails } from "$lib/loadproject"; // Importing as type-only

import { getProjectDetails } from "$lib/loadproject";
//import type {Project} from "$lib/loadproject";
import { promises as fsPromises } from 'fs';

async function testGetProjectDetails() {
    try {
        // Testfall 1: Erfolgreiches Laden eines vorhandenen Projekts ('test')
        const projectId = '0caeed98-7c83-4250-bb2b-aa9b093b5368';
        const result = await getProjectDetails(projectId);
        assertResult(result, null, /^src\/upload\/test$/, ['created: 2024-06-12T14:48:45.609Z', 'zeit: 1718203725673']);

        // Testfall 2: Projekt nicht gefunden ('test3' existiert nicht)
        const nonExistingProjectId = 'non_existing_project_id';
        const resultNotFound = await getProjectDetails(nonExistingProjectId);
        assertResult(resultNotFound, 'Project not found', '', []);

        // Testfall 3: Behandlung interner Serverfehler (Simulieren eines Fehlers)
        const originalReadFile = fsPromises.readFile;
        fsPromises.readFile = async () => {
            throw new Error('Failed to read file');
        };

        const resultError = await getProjectDetails(projectId);
        assertResult(resultError, 'Internal Server Error', '', []);

        // Wiederherstellen der Originalfunktion nach dem Test
        fsPromises.readFile = originalReadFile;

        console.log('Alle Tests erfolgreich durchgeführt.');
    } catch (error) {
        console.error('Fehler bei der Ausführung der Tests:', error);
    }
}

// Hilfsfunktion zur Überprüfung der Testergebnisse
function assertResult(result: ProjectDetails, expectedError: string | null, expectedProjectFolder: RegExp | string, expectedMetadata: string[]) {
    if (result.error !== expectedError) {
        throw new Error(`Erwarteter Fehler: '${expectedError}', erhalten: '${result.error}'`);
    }
    if (expectedProjectFolder instanceof RegExp) {
        if (!expectedProjectFolder.test(result.projectfolder)) {
            throw new Error(`Erwarteter Projektordner: '${expectedProjectFolder}', erhalten: '${result.projectfolder}'`);
        }
    } else {
        if (result.projectfolder !== expectedProjectFolder) {
            throw new Error(`Erwarteter Projektordner: '${expectedProjectFolder}', erhalten: '${result.projectfolder}'`);
        }
    }
    if (!arraysEqual(result.metadata, expectedMetadata)) {
        throw new Error(`Erwartete Metadaten: '${expectedMetadata}', erhalten: '${result.metadata}'`);
    }
}

// Hilfsfunktion zur Vergleich von Arrays
function arraysEqual(arr1: any[], arr2: any[]): boolean {
    if (arr1.length !== arr2.length) return false;
    for (let i = 0; i < arr1.length; i++) {
        if (arr1[i] !== arr2[i]) return false;
    }
    return true;
}

// Test ausführen
testGetProjectDetails();
