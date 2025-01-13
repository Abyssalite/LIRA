import sys
import json

def main():
    try:
        # Lies die Eingabedaten, die von Node.js gesendet wurden
        input_data = sys.stdin.read()

        # Debug: Eingabe loggen
        print(f"Received input: {input_data}", file=sys.stderr)

        # JSON-Daten parsen
        data = json.loads(input_data)

        # Debug: Geparste Daten ausgeben
        print(f"Parsed data: {data}", file=sys.stderr)

        # Erstelle eine Testausgabe
        response = {
            "status": "success",
            "message": "Python script executed successfully",
            "receivedData": data
        }

        # Ausgabe als JSON an Node.js senden
        print(json.dumps(response))
    except Exception as e:
        # Fehlerbehandlung: Fehlerausgabe an stderr senden
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
