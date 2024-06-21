FROM node:20.14.0-buster 

# Create and change to the app directory
WORKDIR /app/server

# package.json und package-lock.json kopieren und Abhängigkeiten installieren
COPY ./server/package*.json ./
RUN npm install

# Copy the rest of the application code
COPY ./server/server.mjs ./

# Expose the port the app runs on
EXPOSE 3001

# Define the command to run app
CMD ["node", "server.mjs"]
