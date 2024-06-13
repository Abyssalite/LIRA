export async function init() {
    await fetch("http://localhost:5173/api/v1/fileManager/init", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    });
}
export async function createProject(projectName: string) {
    await fetch("http://localhost:5173/api/v1/fileManager/createProject", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ projectName })
    });
}

export async function renameProject(projectName: string, newName: string) {
    await fetch("http://localhost:5173/api/v1/fileManager/renameProject", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ projectName, newName })
    });
}

export async function listProjects() {
    const response = await fetch(
        "http://localhost:5173/api/v1/fileManager/listProjects",
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        }
    );
    return response.json();
}

export async function deleteProject(projectName: string) {
    await fetch("http://localhost:5173/api/v1/fileManager/deleteProject", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ projectName })
    });
}
//TODO proper return values for error handling
export async function addFileToProject(file: File, projectName: string) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("projectName", projectName);
    await fetch("http://localhost:5173/api/v1/fileManager/addFileToProject", {
        method: "POST",
        body: formData
    });
}

export async function deleteFileFromProject(fileName: string, projectName: string) {
    await fetch("http://localhost:5173/api/v1/fileManager/deleteFile", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ fileName, projectName })
    });
}


export async function listFilesInProject(projectName: string) {
    const response = await fetch(
        "http://localhost:5173/api/v1/fileManager/listFiles",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        }
    );

    return response.json();

}

export async function getProject(projectName: string) {
    const response = await fetch(
        "http://localhost:5173/api/v1/fileManager/getProject",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        }
    );

    return response.json();
}

export async function getFilesFromProjectByEnding(projectName: string, fileEnding: string) {
    const response = await fetch(
        "http://localhost:5173/api/v1/fileManager/getFilesByEnding",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, fileEnding })
        }
    );

    return response.json();
}


export async function addMetaData(projectName: string, key: string, value: string) {
    const response = await fetch(
        "http://localhost:5173/api/v1/fileManager/addMetaData",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, key, value })
        }
    );

    return response.json();
}

export async function deleteMetaData(projectName: string, key: string) {
    const response = await fetch(
        "http://localhost:5173/api/v1/fileManager/deleteMetaData",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName, key })
        }
    );

    return response.json();
}

export async function getMetaData(projectName: string) {
    const response = await fetch(
        "http://localhost:5173/api/v1/fileManager/getMetaData",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        }
    );

    return response.json();
}

export async function getId(projectName: string) {
    const response = await fetch(
        "http://localhost:5173/api/v1/fileManager/getID",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ projectName })
        }
    );

    return response.json();
}