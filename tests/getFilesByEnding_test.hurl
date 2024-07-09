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

# Perform a POST request with a valid project and file ending. This should return a list of files.
POST http://localhost:5173/api/v1/get-files

Content-Type: application/json

{
    "projectName": "existingProject",
    "fileEnding": ".txt"
}
[Asserts]
HTTP/1.1 200
Content-Type: application/json
[Asserts]
jsonpath "$[*]" EXISTS

# Perform a POST request with a valid project and no matching file ending. This should return an empty list.
POST http://localhost:5173/api/v1/get-files
Content-Type: application/json

{
    "projectName": "existingProject",
    "fileEnding": ".nonexistent"
}

[Asserts]
HTTP/1.1 200
Content-Type: application/json
[Asserts]
json "[]" EQUALS "[]"