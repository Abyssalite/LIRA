import type { RequestHandler } from "@sveltejs/kit";
import { detectArtifacts, processFile } from "./helpers";
import fs from "fs";
import path from "path";

export const POST: RequestHandler = async ({ request }) => {
    const body = await request.json();

    if (!body.file) {
        return new Response("No file given", {
            status: 400
        });
    }

    if (!body.file.endsWith(".mp3") && !body.file.endsWith(".json")) {
        return new Response("File must be an mp3 or a json", {
            status: 400
        });
    }

    if (!fs.existsSync(body.file)) {
        return new Response("File not found", {
            status: 400
        });
    }

    console.log("AUDIOERROR - DATEI GEFUNDEN");

    const filePath = body.file;

    console.log("AUDIOERROR - FILEPATH: " + filePath);
    const fileData = fs.readFileSync(filePath);
    const arrayBuffer = fileData.buffer.slice(
        fileData.byteOffset,
        fileData.byteOffset + fileData.byteLength
    );

    if (arrayBuffer instanceof ArrayBuffer) {
        const audioBuffer = await processFile(arrayBuffer);
        console.log("AUDIOERROR - AUDIOBUFFER GELADEN");
        const artifactRanges = detectArtifacts(audioBuffer);

        console.log("Artifacts detected in these ranges:");
        artifactRanges.forEach((range) => {
            console.log(`${range.start.toFixed(2)}ms - ${range.end.toFixed(2)}ms - ${range.value}`);
        });

        const projectName = filePath.split("/")[1];
        const audioSessionName = filePath.split("/")[2];

        fs.writeFileSync(
            "uploads/" + projectName + "/" + audioSessionName + "/audio-errors.json",
            JSON.stringify(artifactRanges)
        );

        return new Response(JSON.stringify(artifactRanges));
    } else {
        throw new Error("Data is not an ArrayBuffer");
    }
};

export const GET: RequestHandler = ({ url }) => {
    const file = url.searchParams.get("file");

    if (!file) {
        return new Response("No file given", {
            status: 400
        });
    }

    const filePath = path.join("uploads", file);

    if (!fs.existsSync(filePath)) {
        return new Response("File not found", {
            status: 404
        });
    }

    return new Response(fs.readFileSync(filePath), {
        headers: {
            "Content-Type": "application/json"
        }
    });
};
