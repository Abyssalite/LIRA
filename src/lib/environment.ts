export const SVELTE_URL: string =
    process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test"
        ? "http://localhost:5173"
        : "http://localhost";

export const VOSK_URL = "ws://188.40.118.243:2700";

export const WEBSOCKET_URL = "http://localhost:3000";
// process.env.NODE_ENV === "development" ? "http://localhost:3000" : "http://localhost:3000";
