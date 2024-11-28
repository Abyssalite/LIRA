import type { RequestHandler } from "@sveltejs/kit";
import { json } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";

interface MarkerData {
    start?: number;
    end?: number;
    word?: string;
    status: string;
}

export const POST: RequestHandler = async ({ request }) => {
    try {
        const { projectName, sessionName } = await request.json();

        // Validate input
        if (typeof projectName !== "string" || !sessionName) {
            return json({ error: "Invalid request format" }, { status: 400 });
        }

        const filePath = path.join("uploads", projectName, sessionName, "comparator.json");

        try {
            // Check if the JSON file exists
            await fs.access(filePath);

            // Read and parse the JSON file content
            const fileContent = await fs.readFile(filePath, "utf8");
            const data = JSON.parse(fileContent);

            // Validate data format
            if (
                !Array.isArray(data) ||
                data.some((item) => typeof item.end !== "number" || typeof item.status !== "string")
            ) {
                console.warn(`Invalid data format in session ${sessionName}`);
                return json({ error: "Invalid data format" }, { status: 400 });
            }

            // Convert JSON data to AAF-like XML
            const aafContent = generateAAFContent(projectName, sessionName, data);

            // Create a Blob-like Buffer to return as a file
            const aafBuffer = Buffer.from(aafContent, "utf-8");

            // Return the file as a response
            return new Response(aafBuffer, {
                headers: {
                    "Content-Type": "application/octet-stream",
                    "Content-Disposition": `attachment; filename="
                    ${projectName}_${sessionName}.aaf"`
                }
            });
        } catch (error) {
            console.error("Failed to process project data:", error);
            return json({ error: "Failed to process project data" }, { status: 500 });
        }
    } catch (error) {
        console.error("Failed to parse request:", error);
        return json({ error: "Failed to parse request" }, { status: 500 });
    }
};

// Function to convert JSON data to AAF-like XML content
function generateAAFContent(projectName: string, sessionName: string, data: MarkerData[]): string {
    const markers = data
        .map((item) => {
            // Convert start/end times to SMPTE-like format
            const startTime = secondsToSMPTE(item.start ?? 0);
            const duration = secondsToSMPTE((item.end ?? 0) - (item.start ?? 0));

            // Map error types to colors
            const colorMap: Record<string, string> = {
                "extra in audio": "#00FF00",
                "missing in audio": "#FF0000",
                "wrong in audio": "#0000FF"
            };

            const color = colorMap[item.status] || "#FFFFFF"; // Default to white if unknown

            return `
                <aaf:Marker>
                    <aaf:Word>${item.word ?? "Unknown"}</aaf:Word>
                    <aaf:Time>${startTime}</aaf:Time>
                    <aaf:Duration>${duration}</aaf:Duration>
                    <aaf:Type>${item.status}</aaf:Type>
                    <aaf:Color>${color}</aaf:Color>
                </aaf:Marker>
            `;
        })
        .join("\n");

    // Wrap markers in AAF structure
    return `
        <?xml version="1.0" encoding="UTF-8"?>
        <aaf:Composition xmlns:aaf="http://www.aafassociation.org/aaf">
            <aaf:Header>
                <aaf:Project>
                    <aaf:Name>${projectName}</aaf:Name>
                    <aaf:Description>Session: ${sessionName}</aaf:Description>
                </aaf:Project>
            </aaf:Header>
            <aaf:Timeline>
                <aaf:Tracks>
                    <aaf:Track>
                        <aaf:ID>1</aaf:ID>
                        <aaf:Name>Error Markers</aaf:Name>
                        <aaf:Markers>
                            ${markers}
                        </aaf:Markers>
                    </aaf:Track>
                </aaf:Tracks>
            </aaf:Timeline>
        </aaf:Composition>
    `;
}

// Utility function to convert seconds to SMPTE time format (HH:MM:SS:FF)
function secondsToSMPTE(seconds: number): string {
    const fps = 25; // Frames per second
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const f = Math.floor((seconds % 1) * fps);
    return `${String(h).padStart(2, "0")}:
            ${String(m).padStart(2, "0")}:
            ${String(s).padStart(2, "0")}:
            ${String(f).padStart(2, "0")}`;
}
