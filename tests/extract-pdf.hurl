# Test: Hochladen einer TXT-Datei (Soll fehlschlagen mit 400)
POST http://localhost:5173/api/v1/extract-pdf

[MultipartFormData]
file: file,data/_README.txt;

# Erwartet: 400 (weil kein PDF)
HTTP/1.1 400


# Test: GET-Request ohne Datei (Soll fehlschlagen mit 400, weil nur POST erlaubt)
GET http://localhost:5173/api/v1/extract-pdf

# Erwartet: 405 (weil der Endpoint nur POST erwartet)
HTTP/1.1 405


# Test: POST ohne Datei (Soll fehlschlagen mit 400)
POST http://localhost:5173/api/v1/extract-pdf

# Erwartet: 400 (weil keine Datei hochgeladen wurde)
HTTP/1.1 400

