# Schritt 1: Build stage
FROM node:20.14.0-buster AS builder

# System-Updates und notwendige Pakete installieren  (Das ist für audiowaveform notwendig)
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    build-essential \
    cmake \
    git \
    libmad0-dev \
    libid3tag0-dev \
    libsndfile1-dev \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Audiowaveform aus dem Sourcecode kompilieren  (Das ist für audiowaveform notwendig)
RUN git clone https://github.com/bbc/audiowaveform.git /audiowaveform && \
    cd /audiowaveform && \
    mkdir build && cd build && \
    cmake .. && \
    make && \
    make install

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

# System-Updates und notwendige Pakete installieren (Das ist für audiowaveform notwendig)
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    libmad0 \
    libid3tag0 \
    libsndfile1 \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Kopieren der Audiowaveform-Binärdatei aus der Build-Stage  (Das ist für audiowaveform notwendig)
COPY --from=builder /usr/local/bin/audiowaveform /usr/local/bin/audiowaveform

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
