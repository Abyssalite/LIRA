import { SVELTE_URL } from "$lib/environment";
import type { RequestHandler } from "@sveltejs/kit";
import fs from "fs/promises";
import path from "path";

/**
 * Reads the error file for a given project and session.
 * If the file does not exist, it triggers `errorCountDuration` to generate it.
 */
export const GET: RequestHandler = async ({ url }) => {
    try {
        const projectName = url.searchParams.get("projectName");
        const sessionName = url.searchParams.get("sessionName");

        if (!projectName || !sessionName) {
            return new Response(JSON.stringify({ error: "Missing parameters" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        const filePath = path.join("uploads", projectName, sessionName, `${sessionName}.error`);

        try {
            // Check if file exists
            await fs.access(filePath);
        } catch {
            console.warn(`Error file not found. Generating...`);
            // If file does not exist, generate it
            const success = await runErrorCountDuration(projectName, sessionName);
            if (!success) {
                return new Response(JSON.stringify({ error: "Failed to generate error file" }), {
                    status: 500,
                    headers: { "Content-Type": "application/json" }
                });
            }
        }

        // Read file content
        const fileContent = await fs.readFile(filePath, "utf8");
        const parsedNumber = parseFloat(fileContent.trim());

        if (isNaN(parsedNumber)) {
            return new Response(JSON.stringify({ error: "File does not contain a valid number" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        return new Response(JSON.stringify({ number: parsedNumber }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });
    } catch (error) {
        const err = error as Error;
        return new Response(
            JSON.stringify({ error: "Failed to read file", details: err.message }),
            {
                status: 500,
                headers: { "Content-Type": "application/json" }
            }
        );
    }
};

/**
 * Triggers the error count duration calculation for a given project and session.
 */
async function runErrorCountDuration(projectName: string, sessionName: string): Promise<boolean> {
    try {
        const response = await fetch(`${SVELTE_URL}/api/v1/errorDurationCount?`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ project: projectName, session: sessionName })
        });

        if (!response.ok) {
            throw new Error(`Server Error: ${response.statusText}`);
        }
        return true;
    } catch (err) {
        console.error("Failed to run errorCountDuration:", err);
        return false;
    }
}
