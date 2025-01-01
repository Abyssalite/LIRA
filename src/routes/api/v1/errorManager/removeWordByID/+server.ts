import path from "path";
import fs from "fs/promises";
import { json } from "@sveltejs/kit";

export async function DELETE({ request }) {
    const { project, ID, location } = await request.json();

    if (!project || !ID) {
        return json({ error: "Missing project or ID" }, { status: 400 });
    }

    const projectPath = path.join(process.cwd(), "uploads", project, location + ".json");

    try {
        // Read and parse the JSON file
        const data = JSON.parse(await fs.readFile(projectPath, "utf-8"));
        const newData = data.filter((obj: { ID: string }) => obj.ID !== ID);

        // Check if the item was actually removed
        if (newData.length === data.length) {
            return json({ error: "Item not found" }, { status: 404 });
        }

        await fs.writeFile(projectPath, JSON.stringify(newData, null, 2), "utf-8");

        return json({ success: true });
    } catch (error) {
        const errorString = error as string;
        throw new Error(`Error editing JSON data: ` + errorString);
    }
}
