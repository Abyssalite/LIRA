import { writable } from 'svelte/store';
import adapter from '@sveltejs/adapter-node';
import preprocess from 'svelte-preprocess';

export const count = writable(0);

export default {
    preprocess: preprocess(),
    kit: {
        adapter: adapter()
    }
};