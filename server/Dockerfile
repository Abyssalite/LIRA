# Use the official Node.js image from the Docker Hub
FROM node:20.14.0-buster 

# Create and change to the app directory
WORKDIR /app

# Copy package.json and package-lock.json from the main folder to the working directory
COPY ../package*.json ./
RUN npm install

# Copy the rest of your application code from the main folder
COPY ../ ./

# Expose the port the app runs on
EXPOSE 5173

# Define the command to run your app
CMD ["npm", "start"]