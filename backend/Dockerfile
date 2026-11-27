FROM node:18-slim

WORKDIR /app

# Prisma requires OpenSSL at runtime.
RUN apt-get update \
	&& apt-get install -y --no-install-recommends openssl \
	&& rm -rf /var/lib/apt/lists/*

# Copy Prisma schema first: the "postinstall" script (prisma generate) needs it
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies (postinstall generates the Prisma client)
RUN npm ci

# Copy source code
COPY . .

# Expose backend port
EXPOSE 5000

# Start server
CMD ["node", "src/server.js"]
