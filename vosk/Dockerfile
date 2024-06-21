# Verwende ein Basisimage mit Python (z.B. Python 3.8)
FROM python:3.8

# Installiere die Abhängigkeiten
RUN pip install --no-cache-dir -r requirements.txt

# Exponiere den Port, den der Vosk-Server verwenden wird (falls erforderlich)
EXPOSE 2700

# Starte den Vosk-Server beim Start des Containers
CMD ["python3", "./asr_server.py"]
