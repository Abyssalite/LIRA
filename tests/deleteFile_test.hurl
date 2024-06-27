#Request to delete file from filemanager

# POST request to delete a file from a project with valid data
POST http://localhost:5173/api/v1/delete-file

{
    "projektName": "testProject1"
    "fileName": "test.txt"
}

# Erwartet HTTP 200 und eine JSON-Antwort mit success: true
HTTP 200
Content-Type: application/json

[Asserts]
jsonpath "$.success" == true

# POST request without projectName
POST http://localhost:5173/api/v1/delete-file

{
    "fileName": "test.txt"
}


