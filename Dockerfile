# Schritt 1: Build stage
FROM ubuntu:20.04 AS builder

# Verhindern von interaktiven Eingabeaufforderungen (Zeitzonenabfrage)
ENV DEBIAN_FRONTEND=noninteractive

# System-Updates und notwendige Pakete installieren (Das ist für audiowaveform notwendig)
RUN apt-get update && apt-get install -y \
    git \
    software-properties-common \
    curl \
    ca-certificates \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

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
FROM ubuntu:20.04

# Verhindern von interaktiven Eingabeaufforderungen (Zeitzonenabfrage)
ENV DEBIAN_FRONTEND=noninteractive

# System-Updates und notwendige Pakete installieren (Das ist für audiowaveform notwendig)
RUN apt-get update && apt-get install -y \
    git \
    software-properties-common \
    curl \
    ca-certificates \
    && curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y nodejs \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*
RUN add-apt-repository ppa:chris-needham/ppa
RUN apt-get update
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
