// server.js
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // SvelteKit dev server URL
    methods: ["GET", "POST"],
    allowedHeaders: ["my-custom-header"],
    credentials: true
  }
});

app.use(cors({
  origin: "http://localhost:5173",
  methods: ["GET", "POST"],
  credentials: true
}));

const upload = multer({ dest: 'uploads/' });

app.use(express.static('public'));

app.post('/upload', upload.single('audio'), (req, res) => {
  const filePath = path.join(__dirname, req.file.path);
  res.send({ filePath });
});

io.on('connection', (socket) => {
  socket.on('audio-chunk', (chunk) => {
    socket.broadcast.emit('audio-chunk', chunk);
  });
});

server.listen(3000, () => {
  console.log('Server listening on port 3000');
});
