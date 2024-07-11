# Test for getting files from a project by file ending

# Perform a POST request with invalid data (missing projectName and fileEnding). This should fail.
POST http://localhost:5173/api/v1/fileManager/getFilesByEnding 


HTTP/1.1 404

# Perform a POST request with a non-existent project. This should fail.
POST http://localhost:5173/api/v1/fileManager/getFilesByEnding


{
    "projectName": "nonExistentProject",
    "fileEnding": ".txt"
}

HTTP/1.1 404

# Perform a POST request with a valid project and file ending. This should return a list of files.
POST http://localhost:5173/api/v1/fileManager/getFilesByEnding



{
    "projectName": "existingProject",
    "fileEnding": ".txt"
}

HTTP/1.1 404



# Perform a POST request with a valid project and no matching file ending. This should return an empty list.
POST http://localhost:5173/api/v1/fileManager/getFilesByEnding


{
    "projectName": "existingProject",
    "fileEnding": ".nonexistent"
}


HTTP/1.1 200


