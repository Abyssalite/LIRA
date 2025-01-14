import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vitest/config";
import path from "path";

const isDev = process.env.NODE_ENV === "development" || process.env.NODE_ENV === "local-production";
const proxyTarget = isDev ? "http://localhost:3000" : "http://188.40.118.243:3000";

export default defineConfig({
    plugins: [sveltekit()],
    test: {
        include: ["tests/**/*.{test,spec}.{js,ts}"]
    },
    build: {
        rollupOptions: {
            external: ["fs", "child_process"]
        }
    },
    optimizeDeps: {
        exclude: ["fs", "child_process"]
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
            allow: [path.resolve(__dirname, "uploads")]
        },
        port: 5173
    },
    worker: {
        format: "es"
    }
});
