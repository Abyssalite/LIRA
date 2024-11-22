import path from "path";
import { init } from "$lib/errorCommentManager";
import fs from "fs";
import { json } from "@sveltejs/kit";

// Fetch all data
export function GET({ url }) {
    const filePath = url.searchParams.get("path"); // Extract the "path" query parameter
    if (!filePath) {
        return json({ error: "Missing file path" }, { status: 400 });
    }

    const projectPath = path.join(process.cwd(), "uploads", filePath, "errorComment.json");
    console.log(projectPath);

    init(projectPath);

    // Read file content
    const fileContent = fs.readFileSync(projectPath);
    return new Response(fileContent, {
        headers: {
            "Content-Type": "application/json"
        }
    });
}
