/* eslint-disable */
import express from "express";
import http from "http";
import { Server } from "socket.io";
import fs from "fs";
import path from "path";
import cors from "cors";

const app = express();
const server = http.createServer(app);
const isDev = process.argv.slice(2) == "dev";
console.log("Current Dir:" + process.cwd() + " isDev: " + isDev);

let currentPath = "";

// Set up CORS middleware for Express
app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST"],
        allowedHeaders: ["Content-Type", "lira-audio-stream"],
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

app.post("/fetch-json", express.json(), (req, res) => {
    const { jsonPath } = req.body;

    if (!jsonPath) {
        return res.status(400).json({ error: "No JSON path provided" });
    }

    const resolvedPath = path.resolve(
        isDev ? "../uploads/" : "uploads/",
        jsonPath + "_audiowaveform.json"
    );
    console.log(resolvedPath);

    fs.readFile(resolvedPath, "utf8", (err, data) => {
        if (err) {
            console.error("Error reading JSON file:", err);
            return res.status(500).json({ error: "Failed to read JSON file" });
        }

        try {
            const jsonData = JSON.parse(data);
            res.json(jsonData);
        } catch (parseError) {
            console.error("Error parsing JSON file:", parseError);
            res.status(500).json({ error: "Invalid JSON format" });
        }
    });
});

const CHUNK_SIZE = 2048 * 1024; // 2MB

io.on("connection", (socket) => {
    console.log("New client connected");

    const _filePath =
        (isDev ? "../uploads/" : "uploads/") +
        socket.handshake.query.filePath.split(".wav")[0] +
        ".mp3";
    console.log(_filePath);
    const fileSize = fs.statSync(_filePath).size;
    const numberOfChunks = Math.ceil(fileSize / CHUNK_SIZE);

    const streamAudioFile = (filePath) => {
        if (!filePath) {
            socket.emit("audio-error", "File path not provided or invalid");
            return;
        }

        const readStream = fs.createReadStream(filePath, {
            highWaterMark: CHUNK_SIZE
        });

        readStream.on("data", (chunk) => {
            console.log(currentPath);
            socket.emit("audio-chunk", chunk);
        });

        readStream.on("end", () => {
            socket.emit("audio-end");
            console.log("Audio streaming ended");
            socket.disconnect();
        });

        readStream.on("error", (err) => {
            console.error("Error reading audio file", err);
            socket.emit("audio-error", "Error reading audio file");
            socket.disconnect();
        });
    };

    socket.on("request-audio", () => {
        socket.emit("num-data", numberOfChunks);
        streamAudioFile(_filePath);
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
/* eslint-enable */
