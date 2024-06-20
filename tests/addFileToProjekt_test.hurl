#Perform request with a txt file. Should fail.
POST http://localhost:5173/api/v1/extract-pdf

[MultipartFormData]
file: file,data/_README.txt;

# This one should return code 400 ( bad request),
# because we send a txt not a pdf 
HTTP 400

# Perform a GET request without a file. This should fail.
GET http://localhost:5173/api/v1/extract-pdf

# Expect method not allowed
HTTP 405

# Perform a POST request without a file. This should fail.
POST http://localhost:5173/api/v1/extract-pdf

[MultipartFormData]
# Expect "bad request" code
HTTP 400

# Send a pdf file.
POST http://localhost:5173/api/v1/extract-pdf

[MultipartFormData]
file: file,data/PiMalDaumenProduktionsfassung.pdf;

# This one should work just fine.
# Expect JSON response with the result.
HTTP 200
Content-Type: application/json

# Send another pdf file.
POST http://localhost:5173/api/v1/extract-pdf

[MultipartFormData]
file: file,data/Lesefassung_Bulletproof_Becoming_Bulletproof.pdf;

# This one should work just fine.
# Expect JSON response with the result.
HTTP 200
Content-Type: application/json

