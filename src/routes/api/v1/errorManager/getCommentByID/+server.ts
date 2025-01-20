import { json } from "@sveltejs/kit";
import { getCommentByID } from "$lib/errorManager";

// Fetch all data
export function GET({ url }) {
    const ID = url.searchParams.get("id"); // Extract the "id" query parameter

    if (!ID) {
        return json({ success: false, message: "Missing ID" }, { status: 400 });
    }
    try {
        const comment = getCommentByID(ID);
        return json({ success: true, message: "Getting comment successfully", comment: comment });
    } catch (error) {
        const errorString = error as string;
        return json(
            { success: false, message: "Error getting comment" + errorString },
            { status: 500 }
        );
    }
}
