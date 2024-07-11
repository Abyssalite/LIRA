export const SVELTE_URL: string =
    process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test"
        ? "http://localhost:5173"
        : process.env.NODE_ENV === "local-production"
            ? "http://localhost"
            : "http://188.40.118.243";

export const VOSK_URL = "ws://localhost:2700";

export const WEBSOCKET_URL: string =
    process.env.NODE_ENV === "development" || process.env.NODE_ENV === "local-production"
        ? "http://localhost:3000"
        : "http://188.40.118.243:3000";
