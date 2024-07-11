# Request to get project ID with valid projectName
POST http://localhost:5173/api/v1/fileManager/getID
{
    "projectName": "testProject1"
}
# Expect HTTP 200 and a JSON response with the project ID
HTTP/1.1 200 

# Replace "expectedProjectId" with the actual expected ID
{
    "id": "expectedProjectId"
}

# Request to get project ID without projectName
POST http://localhost:5173/api/v1/fileManager/getID

{
    "projectName": "missing"
}

# Expect HTTP 400 (Bad Request) due to missing projectName
HTTP/1.1 400

# Request to get project ID with a non-existent projectName
POST http://localhost:5173/api/v1/fileManager/getID

{
    "projectName": "nonExistentProject"
}

# Expect HTTP 200 and a JSON response with id: null
HTTP/1.1 200
Content-Type: application/json

{
    "id": null
}