import { removeWordByID } from "$lib/errorManager";
import { json } from "@sveltejs/kit";

export async function DELETE({ request }) {
    const { file, ID, location } = await request.json();

    if (!file || !ID) {
        return json({ error: "Missing project or ID" }, { status: 400 });
    }

    try {
        removeWordByID(file, ID, location);
        return json({ success: true, message: "Word removed successfully" });
    } catch (error) {
        const errorString = error as string;
        return json(
            { success: false, message: "Error removing word" + errorString },
            { status: 500 }
        );
    }
}
