import type { PlaywrightTestConfig } from "@playwright/test";

const config: PlaywrightTestConfig = {
    webServer: {
        command: "npm run build && npm run preview & && cd server.mjs && node server.mjs",
        port: 4173
    },
    testDir: "tests",
    testMatch: /(.+\.)playwright\.[jt]s/
};

export default config;
