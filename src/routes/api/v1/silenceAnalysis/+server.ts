import { getProjectSettings } from "$lib/fileManager";
import { insertanalyzeSilence } from "$lib/silenceAnalysis";

export async function POST({ request }) {
    try {
        const { projectName, audioSessionName, file } = await request.json();

        if (!projectName || !audioSessionName) {
            return new Response("Missing projectName or audioSessionName in request", {
                status: 400
            });
        }

        const wavPath =
            "uploads/" +
            projectName +
            "/" +
            audioSessionName +
            "/" +
            file.replace(".wav", "_compressed_8000.wav");
        if (wavPath) {
            console.log("Found audio file for silence analysis:", wavPath);

            const projectSettings = getProjectSettings(projectName);
            if (projectSettings) {
                const settings = JSON.parse(projectSettings);
                const silenceThreshold = settings.silenceThreshold;
                const silenceLengthThreshold = settings.silenceLengthThreshold;

                const jsonPath =
                    "uploads/" + projectName + "/" + audioSessionName + "/" + "comparator.json";

                console.log("Silence Threshold:", silenceThreshold);
                console.log("Silence Length Threshold:", silenceLengthThreshold);

                await insertanalyzeSilence(
                    wavPath,
                    silenceThreshold,
                    silenceLengthThreshold,
                    jsonPath
                );
            } else {
                throw new Error("Cannot find setting");
            }
        } else {
            return new Response("Cannot find audio file.", {
                status: 404
            });
        }

        // Return response
        return new Response("Silence analyze successfuly", {
            status: 200
        });
    } catch (error) {
        const errorString = error as string;
        return new Response(`Failed to analyze silence: ${errorString}`, {
            status: 500
        });
    }
}
