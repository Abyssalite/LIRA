FROM node:20.14.0-buster 

# Create and change to the app directory
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY server.mjs ./

# Expose the port the app runs on
EXPOSE 3000

# Define the command to run app
CMD ["node", "server.mjs"]
