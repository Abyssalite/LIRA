#Request to delete file from filemanager

# POST request to delete a file from a project with valid data
POST http://localhost:5173/api/v1/delete-file

{
    "projektName": "testProject1",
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

# Erwartet HTTP 400 (Bad Request) aufgrund fehlendem projectName
HTTP 400

# POST request without fileName
POST http://localhost:5173/api/v1/delete-file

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
Content-Type: application/json

[Asserts]
jsonpath "$.success" == false

# POST request to delete a file from a non-existent project
POST http://localhost:5173/api/v1/delete-file

{
    "projectName": "nonExistentProject",
    "fileName": "testFile.txt"
}

# Erwartet HTTP 200 und eine JSON-Antwort mit success: false
HTTP 200
Content-Type: application/json

[Asserts]
jsonpath "$.success" == false