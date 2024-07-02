# Verwende ein Basisimage mit Python (z.B. Python 3.8)
FROM python:3.8

# Installiere wget und unzip
RUN apt-get update && apt-get install -y wget unzip

# Installiere die Abhängigkeiten
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Setze das Arbeitsverzeichnis im Container
WORKDIR /app

# Kopiere die Anwendung und das asr_server.py Skript in das Arbeitsverzeichnis
COPY . .

# Lade das Vosk-Modell herunter und entpacke es in /app/model
RUN wget -O vosk-model.zip "https://alphacephei.com/vosk/models/vosk-model-de-0.21.zip" && \
    unzip vosk-model.zip -d . && \
    rm vosk-model.zip && \
    mv vosk-model-de-0.21 model

# Exponiere den Port, den der Vosk-Server verwenden wird (falls erforderlich)
EXPOSE 2700

# Starte den Vosk-Server beim Start des Containers
CMD ["python3", "./asr_server.py"]
