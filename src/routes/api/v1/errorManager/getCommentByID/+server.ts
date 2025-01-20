import { json } from "@sveltejs/kit";
import { getCommentByID } from "$lib/errorManagerHelper";

// Fetch all data
export function GET({ url }) {
    const ID = url.searchParams.get("id"); // Extract the "id" query parameter

    if (!ID) {
        return json({ success: false, message: "Missing file path or ID" }, { status: 400 });
    }
    try {
        const comment = getCommentByID(ID);
        if (!comment) {
            return json({ success: false, message: "Comment not found" }, { status: 404 });
        }
        return json({ success: true, message: "get comment successfully", comment: comment });
    } catch (error) {
        const errorString = error as string;
        return json(
            { success: false, message: "get comment error" + errorString },
            { status: 500 }
        );
    }
}
