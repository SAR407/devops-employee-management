
# Step 1: Use Node.js 24
FROM node:24-bookworm-slim

# Step 2: Install native build tools
RUN apt-get update && apt-get install -y \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Step 3: Set working directory
WORKDIR /app

# Step 4: Copy package files
COPY package*.json ./

# Step 5: Install dependencies
RUN npm ci --omit=dev

# Step 6: Copy application files
COPY . .

# Step 7: Create database directory
RUN mkdir -p /app/database

# Step 8: Set production environment
ENV NODE_ENV=production

# Step 9: Document application port
EXPOSE 3000

# Step 10: Start application
CMD ["npm", "start"]
