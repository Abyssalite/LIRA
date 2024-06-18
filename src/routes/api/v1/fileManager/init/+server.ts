import { json } from "@sveltejs/kit";
import { init } from "$lib/fileManager";

export async function GET() {
    const result = init();
    return json({ success: result });
}
