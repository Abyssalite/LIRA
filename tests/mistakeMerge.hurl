
POST http://localhost:5173/api/v1/mistakeMerge
Content-Type: application/json

{
  "timeTolerance": 1,
  "jsonPath": "./tests/data/comparator.json"
}


HTTP 200


POST http://localhost:5173/api/v1/mistakeMerge
Content-Type: application/json

{
  "timeTolerance": 1
}


HTTP 500



POST http://localhost:5173/api/v1/mistakeMerge
Content-Type: application/json
{
  "timeTolerance": "istEinStringSondernKeineZahl",
  "jsonPath": "fileDoesNot.exist"
}
HTTP 500