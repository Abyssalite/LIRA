/* eslint-disable */
import express from "express";
import http from "http";
import { Server } from "socket.io";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import queryString from "query-string";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const server = http.createServer(app);

// Set up CORS middleware for Express
app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST"],
        allowedHeaders: ["lira-audio-stream"],
        credentials: true
    })
);

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"],
        allowedHeaders: ["lira-audio-stream"],
        credentials: true
    }
});

// Function to resolve the file path from the URL parameter
const resolveFilePath = (url) => {
    const parsed = queryString.parseUrl(url);
    return parsed.query.filePath ? path.join(__dirname, "uploads", parsed.query.filePath) : null;
};

const CHUNK_SIZE = 512 * 1024; // 512 KB

io.on("connection", (socket) => {
    console.log("New client connected");

    const streamAudioFile = (filePath) => {
        if (!filePath) {
            socket.emit("audio-error", "File path not provided or invalid");
            return;
        }

        const readStream = fs.createReadStream(filePath, {
            highWaterMark: CHUNK_SIZE
        });

        readStream.on("data", (chunk) => {
            socket.emit("audio-chunk", chunk);
        });

        readStream.on("end", () => {
            socket.emit("audio-end");
            console.log("Audio streaming ended");
        });

        readStream.on("error", (err) => {
            console.error("Error reading audio file", err);
            socket.emit("audio-error", "Error reading audio file");
        });
    };

    socket.on("request-audio", (url) => {
        console.log("Received request for audio file");
        console.log("URL:", url);
        const filePath = resolveFilePath(url);
        streamAudioFile(filePath);
    });

    socket.on("disconnect", () => {
        console.log("Client disconnected");
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
/* eslint-enable */
