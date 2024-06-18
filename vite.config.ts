import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
<<<<<<< HEAD
    plugins: [sveltekit()],
    test: {
        include: ["tests/**/*.{test,spec}.{js,ts}"]
    },
    server: {
        proxy: {
            "/socket.io": {
                target: "http://localhost:3000", // Socket.io server URL
                ws: true,
                changeOrigin: true
            }
        }
    }
});
