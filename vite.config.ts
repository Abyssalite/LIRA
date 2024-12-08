import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";

const isDev = process.env.NODE_ENV === "development" || process.env.NODE_ENV === "local-production";
const proxyTarget = isDev ? "http://localhost:3000" : "http://188.40.118.243:3000";

export default defineConfig({
    plugins: [sveltekit()],
    test: {
        include: ["tests/**/*.{test,spec}.{js,ts}"]
    },
    server: {
        proxy: {
            "/socket.io": {
                target: proxyTarget,
                ws: true,
                changeOrigin: true
            }
        },
        fs: {
            // Allow serving files from the `uploads` folder
            allow: ["C:/Users/Anwender/Buchfunk/buchfunk/uploads"]
        },
        port: 5173
    },
    worker: {
        format: "es"
    }
});
