# Test: Versuch, eine Anfrage ohne Body zu senden. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-project
HTTP 400
[Asserts]
jsonpath "$.error" == "No project name provided"

# Test: Versuch, eine Anfrage mit unvollständigen Daten zu senden. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-project
Content-Type: application/json
{
  "wrongKey": "exampleProject"
}
HTTP 400
[Asserts]
jsonpath "$.error" == "No project name provided"

# Test: Erfolgreicher Löschvorgang
POST http://localhost:5173/api/v1/delete-project
Content-Type: application/json
{
  "projectName": "exampleProject"
}
HTTP 200
[Asserts]
jsonpath "$.success" == true

# Test: Versuch, ein nicht existierendes Projekt zu löschen. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-project
Content-Type: application/json
{
  "projectName": "nonExistingProject"
}
HTTP 404
[Asserts]
jsonpath "$.error" == "Project not found"