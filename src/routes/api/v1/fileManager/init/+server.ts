import { init } from "$lib/fileManager";
import { json } from "@sveltejs/kit";

export function GET() {
    try {
        const result = init();
        return json({ result });
    } catch (error) {
        return json({ error });
    }
}
