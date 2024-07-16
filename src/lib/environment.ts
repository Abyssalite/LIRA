export const SVELTE_URL: string = (() => {
    //restructured because npm run format keeps fucking it up
    if (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test") {
        return "http://localhost:5173";
    } else if (process.env.NODE_ENV === "local-production") {
        return "http://localhost";
    } else {
        return "http://188.40.118.243";
    }
})();

export const VOSK_URL = "ws://188.40.118.243:2700";

export const WEBSOCKET_URL: string =
    process.env.NODE_ENV === "development" || process.env.NODE_ENV === "local-production"
        ? "http://localhost:3000"
        : "http://188.40.118.243:3000";
