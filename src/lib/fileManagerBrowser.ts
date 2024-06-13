
export async function init() {
    await fetch("http://localhost:5173/api/v1/fileManager/init", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    });
}
export async function createProject(projectName:string) {
    await fetch("http://localhost:5173/api/v1/fileManager/createProject", {
        method: "POST", 
        headers: {
            "Content-Type": "application/json" 
        },
        body: JSON.stringify({ projectName }) 
    });
}
