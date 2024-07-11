import adapter from "@sveltejs/adapter-node";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

console.log("NODE_ENV: " + process.env.NODE_ENV);

/** @type {import('@sveltejs/kit').Config} */
const config = {
    // Consult https://kit.svelte.dev/docs/integrations#preprocessors
    // for more information about preprocessors
    preprocess: vitePreprocess(),
    kit: {
        // adapter-auto only supports some environments, see https://kit.svelte.dev/docs/adapter-auto for a list.
        // If your environment is not supported, or you settled on a specific environment, switch out the adapter.
        // See https://kit.svelte.dev/docs/adapters for more information about adapters.
        adapter: adapter({
            precompress: false,
            maxRequestSize: Infinity // or a very large number
        }),
        //TODO: do this properly, this is just a quick fix to let test the api endpoint with curl, see https://kit.svelte.dev/docs/adapter-node
        csrf: {
            checkOrigin: false
        }
    }
};

export default config;
