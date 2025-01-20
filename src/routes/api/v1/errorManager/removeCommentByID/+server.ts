import { json } from "@sveltejs/kit";
import { removeCommentByID } from "$lib/errorManagerHelper";

export async function DELETE({ request }) {
    const { path, ID } = await request.json();

    if (!path || !ID) {
        return json({ error: "Missing project or ID" }, { status: 400 });
    }

    try {
        removeCommentByID(path, ID); // Remove comment and persist changes
        return json({ success: true, message: "Comment removed successfully" });
    } catch (error) {
        const errorString = error as string;
        return json(
            { success: false, message: "Comment not found" + errorString },
            { status: 404 }
        );
    }
}
