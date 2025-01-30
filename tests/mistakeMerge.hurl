
POST http://localhost:5173/api/v1/mistakeMerge
Content-Type: application/json

{
  "timeTolerance": 1,
  "json": {
    "exampleKey": "exampleValue"
  }
}

HTTP/1.1 200


POST http://localhost:5173/api/v1/mistakeMerge
Content-Type: application/json

{
  "timeTolerance": 1
}

HTTP/1.1 500


POST http://localhost:5173/api/v1/mistakeMerge
Content-Type: application/json

{}

HTTP/1.1 500
