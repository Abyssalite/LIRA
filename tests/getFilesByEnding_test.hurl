# Test for getting files from a project by file ending

# Perform a POST request with invalid data (missing projectName and fileEnding). This should fail.
POST http://localhost:5173/api/v1/get-files

[Asserts]
HTTP/1.1 400

# Perform a POST request with a non-existent project. This should fail.
POST http://localhost:5173/api/v1/get-files
Content-Type: application/json

{
    "projectName": "nonExistentProject",
    "fileEnding": ".txt"
}
[Asserts]
HTTP/1.1 404