import { describe, it, expect } from 'vitest';
import { filterFiles } from '../src/routes/[project_name]/filterFiles';

describe('filterFiles', () => {
    it('should filter out specified keys from the files object', () => {
        const files = {
            manuscript: ["manuscript.pdf"],
            settings: ["settings.json"],
            "some session": [
            ],
            "some session_2": [
            ]
        };

        const keysToRemove = ['manuscript', 'settings'];
        const expectedOutput = {
            "some session": [
            ],
            "some session_2": [
            ]
        };

        expect(filterFiles(files, keysToRemove)).toEqual(expectedOutput);
    });

    it('should return the same object if no keys are specified to remove', () => {
        const files = {
            manuscript: ["manuscript.pdf"],
            settings: ["settings.json"],
            "some session": [
            ],
            "some session_2": [
            ]
        };

        const keysToRemove: string[] = [];
        const expectedOutput = {
            manuscript: ["manuscript.pdf"],
            settings: ["settings.json"],
            "some session": [
            ],
            "some session_2": [
            ]
        };

        expect(filterFiles(files, keysToRemove)).toEqual(expectedOutput);
    });

    it('should return an empty object if all keys are removed', () => {
        const files = {
            manuscript: ["manuscript.pdf"],
            settings: ["settings.json"],
            "some session": [
            ],
            "some session_2": [
            ]
        };

        const keysToRemove = ['manuscript', 'settings', 'some session', 'some session_2'];
        const expectedOutput = {};

        expect(filterFiles(files, keysToRemove)).toEqual(expectedOutput);
    });

    it('should not modify the original files object', () => {
        const files = {
            manuscript: ["manuscript.pdf"],
            settings: ["settings.json"],
            "some session": [
            ],
            "some session_2": [
            ]
        };

        const keysToRemove = ['manuscript'];
        const originalFilesCopy = JSON.parse(JSON.stringify(files));

        filterFiles(files, keysToRemove);

        expect(files).toEqual(originalFilesCopy);
    });
});
