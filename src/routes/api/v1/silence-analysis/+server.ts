import { analyzeSilence  } from "$lib/silenceAnalysis";


export async function POST({ request }: { request: Request }): Promise<Response> {
    const formData = await request.formData();
    const filePath = formData.get('filePath') as string;
    const silenceThreshold = Number(formData.get('silenceThreshold'));
    const silenceLengthThreshold = Number(formData.get('silenceLengthThreshold'));
  
    const silencePeriods = await analyzeSilence(filePath, silenceThreshold, silenceLengthThreshold);

    return new Response(JSON.stringify(silencePeriods), {
        headers: {
            'Content-Type': 'application/json'
        }
    });
}