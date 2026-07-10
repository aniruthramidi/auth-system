# Use standard Node.js image to ensure native dependencies (like bcrypt) compile correctly
FROM node:20

# Set environment to production
ENV NODE_ENV=production

# Create working directory
WORKDIR /usr/src/app

# Copy dependency definitions
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy source code
COPY src/ ./src/

# Expose port
EXPOSE 5001

# Start the application
CMD [ "npm", "start" ]
