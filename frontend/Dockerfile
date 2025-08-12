# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Create public directory
RUN mkdir -p public

# Install dependencies and update package-lock.json
RUN npm install

# Copy source code (excluding public if it doesn't exist)
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine AS runner

WORKDIR /app

# Create a non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Copy standalone build and static files
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Create directory for Nginx to serve static files
RUN mkdir -p /usr/share/nginx/html/_next && \
    cp -r .next/static /usr/share/nginx/html/_next/

# Set permissions
RUN chown -R nextjs:nodejs /app /usr/share/nginx/html/_next
RUN mkdir -p .next/static public && chown -R nextjs:nodejs /app

# Copy necessary files from builder
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static/

# Set proper permissions
RUN chown -R nextjs:nodejs /app

# Set ownership
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV NODE_ENV production

CMD ["node", "server.js"]