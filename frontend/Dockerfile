# ==============================================================================
# STAGE 1: Build the Angular Application
# ==============================================================================
FROM node:18-alpine AS build

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install dependencies (clean install)
RUN npm ci

# Copy source code
COPY . .

# Build the Angular application for Docker (API relative "/api", proxied by Nginx to the backend container)
RUN npm run build -- --configuration docker

# ==============================================================================
# STAGE 2: Serve the compiled app with Nginx Alpine
# ==============================================================================
FROM nginx:1.25-alpine

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY security-headers.conf /etc/nginx/snippets/security-headers.conf

# Copy compiled Angular build output from Stage 1
COPY --from=build /app/dist/portfolio-frontend /usr/share/nginx/html

# Expose HTTP port 80
EXPOSE 80

# Run nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
