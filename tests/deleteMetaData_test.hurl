# Test: Versuch, eine Anfrage ohne Body zu senden. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/fileManager/deleteMetaData
HTTP 404


# Test: Versuch, eine Anfrage mit unvollständigen Daten zu senden. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/fileManager/deleteMetaData

{ "projectName": "exampleProject" }

HTTP 400


# Test: Erfolgreicher Löschvorgang
POST http://localhost:5173/api/v1/fileManager/deleteMetaData
{
     "projectName": "exampleProject",
  "key": "exampleKey"
}
HTTP 200


# Test: Versuch, Metadaten aus einem nicht existierenden Projekt zu löschen. Dies sollte fehlschlagen.
POST http://localhost:5173/api/v1/fileManager/deleteMetaData

{
  "projectName": "nonExistingProject",
  "key": "exampleKey"
}

HTTP 404



