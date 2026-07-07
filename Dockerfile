# Stage 1: Build the React Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

# Install dependencies
COPY frontend/package.json ./
RUN npm install

# Copy source and build
COPY frontend/ ./
RUN npm run build

# Stage 2: Setup the Express Backend and Runner
FROM node:20-alpine AS runner
WORKDIR /app/backend

# Install backend production dependencies
COPY backend/package.json ./
RUN npm install --omit=dev

# Copy backend source
COPY backend/src/ ./src/

# Copy built frontend assets from Stage 1 into the exact relative path expected by index.js
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Expose port and configure environment
EXPOSE 8080
ENV PORT=8080
ENV NODE_ENV=production

# Run the server
CMD ["node", "src/index.js"]
