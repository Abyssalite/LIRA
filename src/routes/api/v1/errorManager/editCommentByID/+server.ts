import path from "path";
import { init } from "$lib/errorManagerHelper";
import fs from "fs/promises";
import { json } from "@sveltejs/kit";

export async function PATCH({ request }) {
    const { project, ID, comment } = await request.json();

    if (!project || !ID) {
        return json({ error: "Missing file path or ID" }, { status: 400 });
    }
    if (typeof comment !== "string") {
        return json({ error: "Invalid comment data" }, { status: 400 });
    }
    const projectPath = path.join(process.cwd(), "uploads", project, "errorComment.json");
    init(projectPath);

    try {
        // Read and parse the JSON file
        const data = JSON.parse(await fs.readFile(projectPath, "utf-8"));

        // Find the object by ID and update its comment
        const itemIndex = data.findIndex((obj: { ID: string }) => obj.ID === ID);
        if (itemIndex === -1) {
            return json({ error: "Item not found" }, { status: 404 });
        }

        data[itemIndex].Comment = comment;
        await fs.writeFile(projectPath, JSON.stringify(data, null, 2), "utf-8");

        return json({ success: true });
    } catch (error) {
        const errorString = error as string;
        throw new Error(`Error editing JSON data: ` + errorString);
    }
}
