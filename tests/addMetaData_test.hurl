#Perform a request with a txt file. This should fail.
POST http://localhost:5173/api/v1/fileManager/addMetaData

[MultipartFormData]
file: file,data/_README.txt;

# This one should return code 500 (internal server error),
# because we send a TXT not a PDF.
HTTP 404

# Perform a GET request. This should fail.
GET http://localhost:5173/api/v1/fileManager/addMetaData

# Expect method not allowed
HTTP 404

# Perform a POST request without a projectName. This should fail.
POST http://localhost:5173/api/v1/fileManager/addMetaData

{
  
    "key": "metadataKey",
    "value": "metadataValue"
}

# Expect "bad request" code
HTTP 400

# Perform a POST request without a key. This should fail.
POST http://localhost:5173/api/v1/fileManager/addMetaData

{
   
    "projectName": "projectName",
    "value": "metadataValue"
}

# Expect "bad request" code
HTTP 400

# Perform a POST request without a value. This should fail.
POST http://localhost:5173/api/v1/fileManager/addMetaData

{
    "key": "metadataKey",
    "projectName": "projectName"
}

# Expect "bad request" code
HTTP 400

# Perform a valid POST request to add metadata. This should succeed.
POST http://localhost:5173/api/v1/fileManager/addMetaData

{

    "key": "metadataKey",
    "value": "metadataValue"
}

# This one should work just fine.
# Expect JSON response with success: true.
HTTP 200
Content-Type: application/json
{
    "success": true
}




