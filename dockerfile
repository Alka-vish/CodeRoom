# Stage 1: Build the frontend
FROM node:20-alpine AS frontend-builder

# Set working directory for frontend
WORKDIR /app/frontend

# Copy frontend source (no dot in the source folder name)
COPY ./frontend .

# Install and build
RUN npm install
RUN npm run build

# Stage 2: Build the backend
FROM node:20-alpine AS backend-builder

# Set working directory for backend
WORKDIR /app/backend

# Copy backend source
COPY ./backend .

# Install backend dependencies
RUN npm install

# Copy the built dist folder from Stage 1 into the backend's public folder
# This is the "Bridge" that connects your frontend to your Express server
COPY --from=frontend-builder /app/frontend/dist ./public

# Expose the port your server is listening on
EXPOSE 3000

# Start the application
CMD ["npm", "start"]


