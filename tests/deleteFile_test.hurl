# POST request to create a new project with valid data
POST http://localhost:5173/api/v1/fileManager/createProject
{
    "projectName": "testProject1"
}

# Expect HTTP 200 and a JSON response with success: true
HTTP 200

# POST request to delete a file from a project with valid data
POST http://localhost:5173/api/v1/fileManager/getProject
{
    "projectName": "testProject1"
}
HTTP 200

# POST request to delete a file from a project with valid data
POST http://localhost:5173/api/v1/upload
[MultipartFormData]
file: file‚data/_README.txt;

HTTP 400



# POST request to delete a file from a project with valid data
POST http://localhost:5173/api/v1/fileManager/addFileToProject
[MultipartFormData]
projectName: testProject1
session: session1
file: file‚_README.txt;

HTTP 200

#Request to delete file from filemanager

# POST request to delete a file from a project with valid data
POST http://localhost:5173/api/v1/fileManager/deleteFile

{
    "projektName": "testProject1",
    "fileName": "_README.txt"
}

# Erwartet HTTP 200 und eine JSON-Antwort mit success: true
HTTP 200
{
    "success": true
}



# POST request without projectName
POST http://localhost:5173/api/v1/tests

{
    "fileName": "_README.txt"
}

# Erwartet HTTP 400 (Bad Request) aufgrund fehlendem projectName
HTTP 400

# POST request without fileName
POST http://localhost:5173/api/v1/fileManager/deleteFile

{
    "projectName": "testProject1"
}

# Erwartet HTTP 400 (Bad Request) aufgrund fehlendem fileName
HTTP 400

# POST request to delete a non-existent file
POST http://localhost:5173/api/v1/delete-file

{
    "projectName": "testProject1",
    "fileName": "nonExistentFile.txt"
}

# Erwartet HTTP 200 und eine JSON-Antwort mit success: false
HTTP 200
{
    "success": false
}

# POST request to delete a file from a non-existent project
POST http://localhost:5173/api/v1/fileManager/deleteFile

{
    "projectName": "nonExistentProject",
    "fileName": "testFile.txt"
}

# Erwartet HTTP 200 und eine JSON-Antwort mit success: false
HTTP 200
{
    "success": false
}