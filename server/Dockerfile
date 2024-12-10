# Verwende ein Node.js-Image als Basis
FROM node:20.14.0-buster 

# Installiere Systemabhängigkeiten
RUN apt-get update && apt-get install -y \
    libasound2 \
    && rm -rf /var/lib/apt/lists/*

# Erstelle und wechsle in das Arbeitsverzeichnis
WORKDIR /app

# Kopiere package.json und package-lock.json und installiere die Abhängigkeiten
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Kopiere den Rest des Anwendungscodes
COPY . .

# Exponiere den Port, auf dem die App läuft
EXPOSE 3000

# Definiere den Startbefehl
CMD ["node", "server.mjs"]
