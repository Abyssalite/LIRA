import { sveltepress } from "@sveltepress/vite";
import { defineConfig } from "vitest/config";
import { defaultTheme } from "@sveltepress/theme-default";
// const isDev = process.env.NODE_ENV === "development";
// const proxyTarget = isDev ? "http://localhost:3000" : "http://localhost:3000";

export default defineConfig({
    plugins: [sveltepress({ theme: defaultTheme() })],
    test: {
        include: ["tests/**/*.{test,spec}.{js,ts}"]
    },
    server: {
        proxy: {
            "/socket.io": {
                target: "http://localhost:3000",
                ws: true,
                changeOrigin: true
            }
        },
        port: 5173
    }
});
