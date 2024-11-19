FROM node:20.14.0-buster 

WORKDIR /app

# package.json und package-lock.json kopieren und Abhängigkeiten installieren
COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .

# Dokumentation builden
RUN npm run build-docs

COPY . /app/docs

RUN npm install -g http-server

# Port auf dem der http-server laufen wird
EXPOSE 7070

# Starten des http-server auf Port 7070
CMD ["http-server", "/app/docs", "-p", "7070"]