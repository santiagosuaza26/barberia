# =====================================
# BARBERCONNECT BACKEND DOCKERFILE
# =====================================

# Build stage
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Install system dependencies for native modules
RUN apk add --no-cache python3 make g++ git

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Production stage
FROM node:18-alpine AS production

# Set working directory
WORKDIR /app

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S barberapp -u 1001

# Install system dependencies for runtime
RUN apk add --no-cache \
    dumb-init \
    && rm -rf /var/cache/apk/*

# Copy package files
COPY package*.json ./

# Copy production dependencies from builder stage
COPY --from=builder --chown=barberapp:nodejs /app/node_modules ./node_modules

# Copy application source code
COPY --chown=barberapp:nodejs . .

# Create necessary directories
RUN mkdir -p uploads logs && \
    chown -R barberapp:nodejs uploads logs

# Generate Prisma client
RUN npx prisma generate

# Build application
RUN npm run build

# Switch to non-root user
USER barberapp

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Use dumb-init for proper signal handling
ENTRYPOINT ["/usr/bin/dumb-init", "--"]

# Start the application
CMD ["npm", "start"]