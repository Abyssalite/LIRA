FROM node:20.14.0-buster 

# Create and change to the app directory
WORKDIR /app

COPY ../server.js ./

# Expose the port the app runs on
EXPOSE 3000

# Define the command to run app
CMD ["node", "server.js"]


