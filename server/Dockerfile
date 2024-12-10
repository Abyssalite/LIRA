FROM node:20.14.0-buster 

# Create and change to the app directory
WORKDIR /app

# package.json und package-lock.json kopieren und Abhängigkeiten installieren
COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .

# Copy the rest of the application code
COPY ./server/server.mjs ./

# Expose the port the app runs on
EXPOSE 3000

# Define the command to run app
CMD ["node", "server.mjs"]
