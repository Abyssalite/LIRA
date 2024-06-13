import { writable } from 'svelte/store';
import { getProjectDetails } from './src/lib/loadproject';


export const count = writable(0);

// Funktion zum Ausführen der Tests
async function runTests() {
    try {
        // Test mit einer gültigen Projekt-ID
        const projectId = '0caeed98-7c83-4250-bb2b-aa9b093b5368';
        console.log(`Testing with project ID: ${projectId}`);
        const result1 = await getProjectDetails(projectId);
        console.log('Result 1:', result1);

        // Test mit einer anderen gültigen Projekt-ID
        const projectId2 = 'f686a27d-55e5-4bea-877c-6a1870da9c25';
        console.log(`Testing with project ID: ${projectId2}`);
        const result2 = await getProjectDetails(projectId2);
        console.log('Result 2:', result2);

        // Test mit einer ungültigen Projekt-ID
        const invalidProjectId = 'invalid-id';
        console.log(`Testing with invalid project ID: ${invalidProjectId}`);
        const result3 = await getProjectDetails(invalidProjectId);
        console.log('Result 3:', result3);
    } catch (error) {
        console.error('Error during tests:', error);
    }
}

// Starte die Tests
runTests();