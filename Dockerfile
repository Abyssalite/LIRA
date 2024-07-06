# Schritt 1: Build stage
FROM node:20.14.0-buster AS builder

# Arbeitsverzeichnis setzen
WORKDIR /app

# package.json und package-lock.json kopieren und Abhängigkeiten installieren
COPY package*.json ./
RUN npm install

# Den Rest der App kopieren und bauen
COPY . .
RUN npm run build

# Schritt 2: Production stage
FROM node:20.14.0-buster

# Arbeitsverzeichnis setzen
WORKDIR /app

# Abhängigkeiten für Production installieren
COPY package*.json ./
RUN npm install

# Build aus dem Build-Stage kopieren
COPY --from=builder /app/build /app/build

# Exponiere den Port
EXPOSE 5173

ENV NODE_ENV=production
ENV PORT=5173

# Startbefehl
CMD ["node", "build"]
