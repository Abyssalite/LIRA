export const SVELTE_URL: string = (() => {
    console.log(import.meta.env.MODE);
    //restructured because npm run format keeps fucking it up
    if (import.meta.env.MODE === "development" || import.meta.env.MODE === "test") {
        return "http://localhost:5173";
    } else if (import.meta.env.MODE === "local-production") {
        return "http://localhost:5173";
    } else {
        return "http://188.40.118.243";
    }
})();

export const VOSK_URL: string = (() => {
    if (import.meta.env.MODE === "local-production") {
        return "ws://buchfunk-vosk-1:2700";
    } else {
        return "ws://188.40.118.243:2700";
    }
})();

export const WEBSOCKET_URL: string =
    /*import.meta.env.MODE === "development" || */ import.meta.env.MODE === "local-production"
        ? "http://localhost:3000"
        : "http://188.40.118.243:3000";
