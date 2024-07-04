# Test: Versuch, eine Anfrage ohne Body zu senden. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-metadata
HTTP 400
[Asserts]
jsonpath "$.error" == "No project name or key provided"

# Test: Versuch, eine Anfrage mit unvollständigen Daten zu senden. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-metadata

[Asserts]
HTTP 400

{ "projectName": "exampleProject" }
HTTP 400
[Asserts]
jsonpath "$.error" == "No key provided"

# Test: Erfolgreicher Löschvorgang
POST http://localhost:5173/api/v1/delete-metadata
Content-Type: application/json
{
     "projectName": "exampleProject",
  "key": "exampleKey"
}
HTTP 200
[Asserts]
jsonpath "$.success" == true

# Test: Versuch, Metadaten aus einem nicht existierenden Projekt zu löschen. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-metadata
Content-Type: application/json
{
  "projectName": "nonExistingProject",
  "key": "exampleKey"
}

HTTP 404
[Asserts]
jsonpath "$.error" == "Project not found"


