import { writable } from 'svelte/store';

export const audioElement = writable<HTMLAudioElement | null>(null);
export const audioContext = writable<AudioContext | null>(null);
export const audioBuffer = writable<Blob | null>(null);
