# Test: Versuch, eine Anfrage ohne Body zu senden. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-project
HTTP 404


# Test: Versuch, eine Anfrage mit unvollständigen Daten zu senden. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-project

{
  "wrongKey": "exampleProject"
}
HTTP 400


# Test: Erfolgreicher Löschvorgang
POST http://localhost:5173/api/v1/delete-project

{
  "projectName": "exampleProject"
}
HTTP 200


# Test: Versuch, ein nicht existierendes Projekt zu löschen. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/delete-project

{
  "projectName": "nonExistingProject"
}
HTTP 404
