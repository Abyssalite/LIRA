// vite.config.ts
import { sveltekit } from "file:///C:/Users/kimon/GitHub/buchfunk/node_modules/@sveltejs/kit/src/exports/vite/index.js";
import { defineConfig } from "file:///C:/Users/kimon/GitHub/buchfunk/node_modules/vitest/dist/config.js";
var isDev = process.env.NODE_ENV === "development" || process.env.NODE_ENV === "local-production";
var proxyTarget = isDev ? "http://localhost:3000" : "http://188.40.118.243:3000";
var vite_config_default = defineConfig({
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
            allow: [
                './', // Allow the root project directory
                'uploads' // Add the uploads directory to the allow list
            ]
        },
        port: 5173
    }
});
export { vite_config_default as default };
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxraW1vblxcXFxHaXRIdWJcXFxcYnVjaGZ1bmtcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkM6XFxcXFVzZXJzXFxcXGtpbW9uXFxcXEdpdEh1YlxcXFxidWNoZnVua1xcXFx2aXRlLmNvbmZpZy50c1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vQzovVXNlcnMva2ltb24vR2l0SHViL2J1Y2hmdW5rL3ZpdGUuY29uZmlnLnRzXCI7aW1wb3J0IHsgc3ZlbHRla2l0IH0gZnJvbSBcIkBzdmVsdGVqcy9raXQvdml0ZVwiO1xuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVzdC9jb25maWdcIjtcblxuY29uc3QgaXNEZXYgPSBwcm9jZXNzLmVudi5OT0RFX0VOViA9PT0gXCJkZXZlbG9wbWVudFwiIHx8IHByb2Nlc3MuZW52Lk5PREVfRU5WID09PSBcImxvY2FsLXByb2R1Y3Rpb25cIjtcbmNvbnN0IHByb3h5VGFyZ2V0ID0gaXNEZXYgPyBcImh0dHA6Ly9sb2NhbGhvc3Q6MzAwMFwiIDogXCJodHRwOi8vMTg4LjQwLjExOC4yNDM6MzAwMFwiO1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICAgIHBsdWdpbnM6IFtzdmVsdGVraXQoKV0sXG4gICAgdGVzdDoge1xuICAgICAgICBpbmNsdWRlOiBbXCJ0ZXN0cy8qKi8qLnt0ZXN0LHNwZWN9Lntqcyx0c31cIl1cbiAgICB9LFxuICAgIHNlcnZlcjoge1xuICAgICAgICBwcm94eToge1xuICAgICAgICAgICAgXCIvc29ja2V0LmlvXCI6IHtcbiAgICAgICAgICAgICAgICB0YXJnZXQ6IHByb3h5VGFyZ2V0LFxuICAgICAgICAgICAgICAgIHdzOiB0cnVlLFxuICAgICAgICAgICAgICAgIGNoYW5nZU9yaWdpbjogdHJ1ZVxuICAgICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICBwb3J0OiA1MTczXG4gICAgfVxufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQXNSLFNBQVMsaUJBQWlCO0FBQ2hULFNBQVMsb0JBQW9CO0FBRTdCLElBQU0sUUFBUSxRQUFRLElBQUksYUFBYSxpQkFBaUIsUUFBUSxJQUFJLGFBQWE7QUFDakYsSUFBTSxjQUFjLFFBQVEsMEJBQTBCO0FBRXRELElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQ3hCLFNBQVMsQ0FBQyxVQUFVLENBQUM7QUFBQSxFQUNyQixNQUFNO0FBQUEsSUFDRixTQUFTLENBQUMsZ0NBQWdDO0FBQUEsRUFDOUM7QUFBQSxFQUNBLFFBQVE7QUFBQSxJQUNKLE9BQU87QUFBQSxNQUNILGNBQWM7QUFBQSxRQUNWLFFBQVE7QUFBQSxRQUNSLElBQUk7QUFBQSxRQUNKLGNBQWM7QUFBQSxNQUNsQjtBQUFBLElBQ0o7QUFBQSxJQUNBLE1BQU07QUFBQSxFQUNWO0FBQ0osQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
