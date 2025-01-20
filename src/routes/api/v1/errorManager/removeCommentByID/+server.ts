import { json } from "@sveltejs/kit";
import { removeCommentByID } from "$lib/errorManager";

export async function DELETE({ request }) {
    const { file, ID } = await request.json();

    if (!file || !ID) {
        return json({ error: "Missing project or ID" }, { status: 400 });
    }

    try {
        removeCommentByID(file, ID); // Remove comment and persist changes
        return json({ success: true, message: "Comment removed successfully" });
    } catch (error) {
        const errorString = error as string;
        return json(
            { success: false, message: "Error removing comment" + errorString },
            { status: 500 }
        );
    }
}
