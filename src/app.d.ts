// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces

declare global {
    namespace App {
        // interface Error {}
        // interface Locals {}
        // interface PageData {}
        // interface PageState {}
        // interface Platform {}
    }

    // https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker
    // for errorExportButton.svelte
    interface Window {
        showSaveFilePicker?: (options?: FilePickerOptions) => Promise<FileSystemFileHandle>;
    }
    interface FilePickerOptions {
        suggestedName?: string;
        types?: {
            description: string;
            accept: Record<string, string[]>;
        }[];
    }
}

export {};
