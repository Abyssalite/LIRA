import path from "path";
import { init } from "$lib/errorManagerHelper";
import fs from "fs/promises";
import { json } from "@sveltejs/kit";

// Fetch all data
export async function GET({ url }) {
    const filePath = url.searchParams.get("path"); // Extract the "path" query parameter
    const id = Number(url.searchParams.get("id")); // Extract the "id" query parameter

    if (!filePath) {
        return json({ error: "Missing file path" }, { status: 400 });
    }

    const projectPath = path.join(process.cwd(), "uploads", filePath, "errorComment.json");
    init(projectPath);

    try {
        // Read file content
        const data = JSON.parse(await fs.readFile(projectPath, "utf-8"));

        //  filter the data byid
        if (id) {
            const item = data.find((obj: { ID: number }) => obj.ID === id);
            if (!item) {
                return json({ success: true, comment: "", isCommented: false });
            }
            return json({ success: true, comment: item.Comment, isCommented: true });
        }
    } catch (error) {
        const errorString = error as string;
        throw new Error(`Error loading JSON data: ` + errorString);
    }
}
