import { initializeData } from "$lib/errorManagerHelper";
import { json } from "@sveltejs/kit";

export function GET({ url }) {
    const filePath = url.searchParams.get("path"); // Extract the "path" query parameter
    try {
        if (!filePath) {
            return json({ success: false, message: "Missing file path" }, { status: 400 });
        }
        initializeData(filePath);
        return json({ success: true, message: "Initialization completed successfully." });
    } catch (error) {
        const errorString = error as string;
        return json(
            { success: false, message: "Initialization comment error" + errorString },
            { status: 500 }
        );
    }
}
