FROM node:20.14.0-buster 

# Create and change to the app directory
WORKDIR /app

# Copy package.json and package-lock.json from the main folder to the working directory
COPY ../package*.json ./
RUN npm install

# Expose the port the app runs on
EXPOSE 3000

# Define the command to run app
CMD ["node", "server.js"]


