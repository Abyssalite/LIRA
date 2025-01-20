import { json } from "@sveltejs/kit";
import { addCommentByID } from "$lib/errorManagerHelper";

export async function POST({ request }) {
    const { path, ID, comment } = await request.json();

    if (!path || !ID) {
        return json({ success: false, message: "Missing file path or ID" }, { status: 400 });
    }
    if (typeof comment !== "string") {
        return json({ success: false, message: "Invalid comment data" }, { status: 400 });
    }

    try {
        addCommentByID(path, ID, comment); // Add comment to the dictionary and update JSON
        return json({ success: true, message: "Comment added successfully" });
    } catch (error) {
        const errorString = error as string;
        return json(
            { success: false, message: "add comment error" + errorString },
            { status: 500 }
        );
    }
}
