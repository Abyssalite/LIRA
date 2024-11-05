import path from "path";
import fs from "fs";
/**
 * Get the Comparator JSON file from a project session
 * USAGE
 * const url = "http://localhost:5173/api/v1/fileManager/getJSON";
        const projectName = "testProject";
        const aufnahmeTag = "testSession";

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ aufnahmeTag, projectName })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log(data); // Process the response data as needed
        } catch (error) {
            console.error("Error sending data:", error);
        }
 * @returns Response with JSON content or Error 
 */
export async function POST({ request }: { request: Request }) {
    const { projektName, aufnahmeTag } = await request.json();
    const projectPath = path.join(
        process.cwd(),
        "uploads",
        projektName,
        aufnahmeTag,
        "comparator.json"
    );

    // Check if the file exists
    if (!fs.existsSync(projectPath)) {
        return new Response("File not found", { status: 404 });
    }

    // Read file content
    const fileContent = fs.readFileSync(projectPath);
    return new Response(fileContent, {
        headers: {
            "Content-Type": "application/json"
        }
    });
}
