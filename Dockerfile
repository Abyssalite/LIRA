# Schritt 1: Build stage
FROM node:20.18 AS builder

# Arbeitsverzeichnis setzen
WORKDIR /app

# package.json und package-lock.json kopieren und Abhängigkeiten installieren
COPY package*.json ./
RUN apt-get update && apt-get upgrade -y
RUN apt-get install -y libasound2
RUN npm install --legacy-peer-deps

# Den Rest der App kopieren und bauen
COPY . .
ARG BUILD_COMMAND=build
RUN echo "The value of BUILD_COMMAND is ${BUILD_COMMAND}"
RUN if [ "$BUILD_COMMAND" = "build-local-production" ]; then npm run build-local-production; else npm run build; fi

# Schritt 2: Production stage
FROM node:20.18

# Setze den non-interaktiven Modus, um Fehler bei der Installation zu vermeiden
ARG DEBIAN_FRONTEND=noninteractive

# Update der Paketquellen und Installation der Abhängigkeiten
RUN apt-get update && apt-get upgrade -y
RUN apt-get install -y \
    libjack-jackd2-0 \
    libasound2 \
    libasound2-dev \
    alsa-utils \
    wget \
    ca-certificates \
    libmad0 \
    libid3tag0 \
    libsndfile1 \
    libgd3 \
    libboost-program-options-dev \
    libboost-filesystem-dev \
    libboost-regex-dev \
    python3.11-venv \
    # Python für AAF Export
    python3 \
    python3-pip \
    python3-venv \
    && rm -rf /var/lib/apt/lists/*

# Dummy ALSA-Konfiguration hinzufügen
RUN echo "pcm.!default { type plug; slave.pcm \"null\" }" > /etc/asound.conf

# Lade das audiowaveform .deb-Paket herunter (für Debian 10/Buster)
# Je nach Porzessorarchitektur wählen
RUN wget https://github.com/bbc/audiowaveform/releases/download/1.10.1/audiowaveform_1.10.1-1-12_amd64.deb -O /tmp/audiowaveform.deb
# RUN wget https://github.com/bbc/audiowaveform/releases/download/1.10.1/audiowaveform_1.10.1-1-12_arm64.deb -O /tmp/audiowaveform.deb

# Installiere das .deb-Paket und behebe etwaige Abhängigkeitsprobleme
RUN dpkg -i /tmp/audiowaveform.deb \
    && apt-get -f install -y \
    && rm -f /tmp/audiowaveform.deb

# Installiere die Python-Bibliothek pyaaf2
# Erstelle ein Python Virtual Environment und aktiviere es
RUN python3 -m venv /app/python_env
ENV VIRTUAL_ENV=/app/python_env
ENV PATH="/app/python_env/bin:$PATH"

# Upgrade pip und installiere die benötigten Python-Pakete
RUN pip install --upgrade pip
RUN pip install pyaaf2

# Kopiere die Python-Dateien in den Container
COPY ./src/routes/api/v1/generateAAF-Python /app/src/routes/api/v1/generateAAF-Python

# Arbeitsverzeichnis setzen
WORKDIR /app

# Abhängigkeiten für Production installieren
COPY package*.json ./
RUN npm install --legacy-peer-deps
    
# Erstelle eine virtuelle Umgebung und installiere Pakete
RUN python3 -m venv /python_env \
&& /python_env/bin/pip install --upgrade pip \
&& /python_env/bin/pip install pyaaf2

# Setze die Umgebung für zukünftige Befehle
ENV PATH="/python_env/bin:$PATH"

# Build aus dem Build-Stage kopieren
COPY --from=builder /app/build /app/build
    
# Exponiere den Port
EXPOSE 5173

ENV PORT=5173

# Startbefehl
CMD ["sh", "-c", "BODY_SIZE_LIMIT=Infinity node build"]
