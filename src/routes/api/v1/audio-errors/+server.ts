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

    if (!fs.existsSync("uploads/" + body.file)) {
        return new Response("File not found", {
            status: 400
        });
    }

    const filePath = "uploads/" + body.file;

    const audioBuffer = await processFile(fs.readFileSync(filePath).buffer);
    const artifactRanges = detectArtifacts(audioBuffer);

    console.log("Artifacts detected in these ranges:");
    artifactRanges.forEach((range) => {
        console.log(
            `${range.startTime.toFixed(2)}ms - ${range.endTime.toFixed(2)}ms - ${range.value}`
        );
    });

    fs.writeFileSync(
        filePath.replace(".mp3", "_audio-errors.json"),
        JSON.stringify(artifactRanges)
    );

    return new Response(JSON.stringify(artifactRanges));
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
