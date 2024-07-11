# Request to get project metadata with valid projectName
POST http://localhost:5173/api/v1/fileManager/getMetaData
{
    "projectName": "testProject1"
}

# Expect HTTP 200 and a JSON response with the project metadata
HTTP/1.1 200 

# Replace with the actual expected metadata structure
{
    "key1": "value1",
    "key2": "value2"
}
# Request to get project metadata without projectName
POST http://localhost:5173/api/v1/fileManager/getMetaData
{
    "projectName": "missing"
}
# Expect HTTP 400 (Bad Request) due to missing projectName
HTTP/1.1 400

# Request to get project metadata with a non-existent projectName
POST http://localhost:5173/api/v1/fileManager/getMetaData
{
    "projectName": "nonExistentProject"
}

# Expect HTTP 200 and a JSON response with empty metadata or error
HTTP/1.1 200 