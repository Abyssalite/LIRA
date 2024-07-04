# Test: Versuch, eine Anfrage ohne Body zu senden. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-project
HTTP 400
[Asserts]
jsonpath "$.error" == "No project name provided"