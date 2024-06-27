#Request to delete file from filemanager

# POST request to delete a file from a project with valid data
POST http://localhost:5173/api/v1/delete-file

{
    "projektName": "testProject1"
    "fileName": "testfile.txt"
}

