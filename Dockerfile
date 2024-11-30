# Schritt 1: Build stage
FROM node:20.14.0-buster AS builder

# Arbeitsverzeichnis setzen
WORKDIR /app

# package.json und package-lock.json kopieren und Abhängigkeiten installieren
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Den Rest der App kopieren und bauen
COPY . .
ARG BUILD_COMMAND=build
RUN echo "The value of BUILD_COMMAND is ${BUILD_COMMAND}"
RUN if [ "$BUILD_COMMAND" = "build-local-production" ]; then npm run build-local-production; else npm run build; fi

# Schritt 2: Production stage
FROM node:20.14.0-buster

# Setze den non-interaktiven Modus, um Fehler bei der Installation zu vermeiden
ARG DEBIAN_FRONTEND=noninteractive

# Update der Paketquellen und Installation der Abhängigkeiten
RUN apt-get update && apt-get install -y \
    software-properties-common \
    curl \
    gnupg2 \
    lsb-release \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Füge das Ubuntu-Repository für audiowaveform hinzu
RUN add-apt-repository ppa:chris-needham/ppa

# Update der Paketquellen nach dem Hinzufügen des Repositories
RUN apt-get update

# Installiere audiowaveform
RUN apt-get install -y audiowaveform

# Arbeitsverzeichnis setzen
WORKDIR /app

# Abhängigkeiten für Production installieren
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Build aus dem Build-Stage kopieren
COPY --from=builder /app/build /app/build

# Exponiere den Port
EXPOSE 5173

ENV PORT=5173

# Startbefehl
CMD ["sh", "-c", "BODY_SIZE_LIMIT=Infinity node build"]
