# Multi-stage Dockerfile for SEL Rockstar
# Stage 1: Build and optimize
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    npm cache clean --force

# Copy application files
COPY . .

# Create optimized build
RUN npm run build:prod || echo "No build step required"

# Stage 2: Production image
FROM nginx:alpine AS production

# Install curl for health checks
RUN apk add --no-cache curl

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf
COPY nginx-default.conf /etc/nginx/conf.d/default.conf

# Copy built files from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy static files if dist doesn't exist
COPY --from=builder /app/*.html /usr/share/nginx/html/ 2>/dev/null || true
COPY --from=builder /app/*.js /usr/share/nginx/html/ 2>/dev/null || true
COPY --from=builder /app/*.json /usr/share/nginx/html/ 2>/dev/null || true

# Create non-root user
RUN addgroup -g 1001 -S appuser && \
    adduser -S -u 1001 -G appuser appuser && \
    chown -R appuser:appuser /usr/share/nginx/html && \
    chown -R appuser:appuser /var/cache/nginx && \
    chown -R appuser:appuser /var/log/nginx && \
    touch /var/run/nginx.pid && \
    chown -R appuser:appuser /var/run/nginx.pid

# Switch to non-root user
USER appuser

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health-check.html || exit 1

# Labels
LABEL maintainer="SEL Rockstar Team" \
      version="1.0.0" \
      description="AI-powered teaching assistant for classroom management" \
      org.opencontainers.image.source="https://github.com/jeastin-ops/SEL-Rockstar" \
      org.opencontainers.image.licenses="MIT"

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
