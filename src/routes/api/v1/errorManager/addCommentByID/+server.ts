import { json } from "@sveltejs/kit";
import { addCommentByID } from "$lib/errorManager";

export async function POST({ request }) {
    const { file, ID, comment } = await request.json();

    if (!file || !ID) {
        return json({ success: false, message: "Missing file path or ID" }, { status: 400 });
    }
    if (typeof comment !== "string") {
        return json({ success: false, message: "Invalid comment data" }, { status: 400 });
    }

    try {
        addCommentByID(file, ID, comment); // Add comment to the dictionary and update JSON
        return json({ success: true, message: "Comment added successfully" });
    } catch (error) {
        const errorString = error as string;
        return json(
            { success: false, message: "Error adding comment" + errorString },
            { status: 500 }
        );
    }
}
