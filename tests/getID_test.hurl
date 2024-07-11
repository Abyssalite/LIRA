# Request to get project ID with valid projectName
POST http://localhost:5173/api/v1/get-project-id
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
POST http://localhost:5173/api/v1/get-project-id

{
    # "projectName" is missing
}

# Expect HTTP 400 (Bad Request) due to missing projectName
HTTP/1.1 400 Bad Request

# Request to get project ID with a non-existent projectName
POST http://localhost:5173/api/v1/get-project-id

{
    "projectName": "nonExistentProject"
}

# Expect HTTP 200 and a JSON response with id: null
HTTP/1.1 200 OK
Content-Type: application/json

{
    "id": null
}