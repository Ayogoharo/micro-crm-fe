# Development Dockerfile for Next.js frontend
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install dependencies first (better layer caching)
COPY package*.json ./
RUN npm install

# Copy application code
COPY . .

# Expose Next.js dev server port
EXPOSE 3000

# Run in development mode with hot reload
CMD ["npm", "run", "dev"]
