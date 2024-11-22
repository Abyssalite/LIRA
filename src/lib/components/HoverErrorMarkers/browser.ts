export async function getComment(project: string, session: string) {
    try {
        const response = await fetch(
            `/api/v1/errorManager/getComment?path=${encodeURIComponent(project + "/" + session)}`,
            {
                method: "GET",
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );
        return response.json();
    } catch (error) {
        const errorString = error as string;
        throw new Error("An error occurred while getting comments." + errorString);
    }
}
