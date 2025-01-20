import { initializeData } from "$lib/errorManager";
import { json } from "@sveltejs/kit";

export function GET({ url }) {
    const path = url.searchParams.get("path"); // Extract the "path" query parameter
    try {
        if (!path) {
            return json({ success: false, message: "Missing file path" }, { status: 400 });
        }
        initializeData(path);
        return json({ success: true, message: "Initialization completed successfully." });
    } catch (error) {
        const errorString = error as string;
        return json(
            { success: false, message: "Initialization comment error" + errorString },
            { status: 500 }
        );
    }
}
