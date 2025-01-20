import path from "path";
import fs from "fs/promises";
import { json } from "@sveltejs/kit";

export async function POST({ request }) {
    const { project, ID, location } = await request.json();

    if (!project || !ID) {
        return json({ error: "Missing project or ID" }, { status: 400 });
    }

    const projectPath = path.join(process.cwd(), "uploads", project, location);

    try {
        // Read and parse the JSON file
        const data = JSON.parse(await fs.readFile(projectPath, "utf-8"));

        // Find the object to edit
        const objIndex = data.findIndex((obj: { ID: string }) => obj.ID === ID);

        if (objIndex === -1) {
            return json({ error: "Item not found" }, { status: 404 });
        }

        data[objIndex] = {
            ...data[objIndex],
            status: "ok"
        };

        // Write the updated data back to the file
        await fs.writeFile(projectPath, JSON.stringify(data, null, 2), "utf-8");

        return json({ success: true });
    } catch (error) {
        const errorString = error as string;
        return json({ error: "delete word error" + errorString }, { status: 500 });
    }
}
