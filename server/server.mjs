/* eslint-disable */
import express from "express";
import http from "http";
import { Server } from "socket.io";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const server = http.createServer(app);

let currentPath = "";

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

const PORT = 3000;
const FILE_PATH = path.join(__dirname, "..", "static", "test.mp3"); // Passe den Pfad an deine Datei an
const CHUNK_SIZE = 512 * 1024; // 512 KB

io.on("connection", (socket) => {
    console.log("New client connected");

    const streamAudioFile = (filePath) => {
        currentPath = path.join(__dirname, "..", filePath);
        console.log(currentPath);
        console.log(FILE_PATH);
        if (!fs.existsSync(currentPath)) {
            socket.emit("audio-error", "File not found");
            return;
        }
        const readStream = fs.createReadStream(currentPath, {
            highWaterMark: CHUNK_SIZE
        });

        readStream.on("data", (chunk) => {
            console.log(currentPath);
            socket.emit("audio-chunk", chunk);
        });

        readStream.on("end", () => {
            socket.emit("audio-end");
            console.log("Audio streaming ended");
        });

        readStream.on("error", (err) => {
            console.error("Error reading audio file", err);
        });
    };

    socket.on("request-audio", (currentPath) => {
        streamAudioFile(currentPath);
    });

    socket.on("disconnect", () => {
        console.log("Client disconnected");
    });
});

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
/* eslint-enable */
