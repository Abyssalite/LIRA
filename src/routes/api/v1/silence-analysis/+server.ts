import { insertanalyzeSilence } from "$lib/silenceAnalysis";

export async function POST({ request }: { request: Request }): Promise<Response> {
    try {
        const formData = await request.formData();
        const filePath = formData.get("filePath") as string;
        const jsonPath = formData.get("jsonPath") as string;
        const silenceThreshold = Number(formData.get("silenceThreshold"));
        const silenceLengthThreshold = Number(formData.get("silenceLengthThreshold"));

        if (!filePath || !jsonPath || isNaN(silenceThreshold) || isNaN(silenceLengthThreshold)) {
            return new Response(null, { status: 400 });
        }

        await insertanalyzeSilence(filePath, silenceThreshold, silenceLengthThreshold, jsonPath);

        return new Response(null, { status: 204 });
    } catch (error) {
        console.error("Fehler bei der Verarbeitung:", error);

        return new Response(null, { status: 500 });
    }
}
