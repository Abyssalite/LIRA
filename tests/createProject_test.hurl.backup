# POST request to create a new project with valid data
POST http://localhost:5173/api/v1/fileManager/createProject

{
    "projectName": "testProject1"
}

# Expect HTTP 200 and a JSON response with success: true
HTTP 200


# POST request without projectName
POST http://localhost:5173/api/v1/fileManager/createProject

{
    
}

# Expect HTTP 400 (Bad Request)
HTTP 400

# POST request to create a project with an existing projectName
POST http://localhost:5173/api/v1/fileManager/createProject

{
    "projectName": "existingProject"
}

# Expect HTTP 200 and a JSON response with success: false
HTTP 200
Content-Type: application/json

[Asserts]        
jsonpath "$.success" == false