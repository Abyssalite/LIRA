import path from "path";
import { init } from "$lib/errorCommentManager";
import fs from "fs/promises";
import { json } from "@sveltejs/kit";

// Fetch all data
export async function GET({ url }) {
    const filePath = url.searchParams.get("path"); // Extract the "path" query parameter
    if (!filePath) {
        return json({ error: "Missing file path" }, { status: 400 });
    }

    const projectPath = path.join(process.cwd(), "uploads", filePath, "errorComment.json");
    init(projectPath);

    // Read file content
    const fileContent = await fs.readFile(projectPath);
    return new Response(fileContent, {
        headers: {
            "Content-Type": "application/json"
        }
    });
}
