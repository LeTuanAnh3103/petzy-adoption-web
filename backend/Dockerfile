# Backend Dockerfile: Node + Python for AI service
FROM node:18-bullseye

# Install Python and pip
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-pip && \
	ln -s /usr/bin/python3 /usr/bin/python && \
	rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package manifests first for better caching
COPY backend/package.json ./package.json

# Install Node dependencies
RUN npm install --production

# Copy backend source
COPY backend/ .

# Install Python dependencies for ai_services.py
# Note: scikit-learn + pandas are heavy; this may take time
RUN pip3 install --no-cache-dir flask pandas pymongo scikit-learn

# Expose ports: Node (5000) and Flask (5001)
EXPOSE 5000 5001

# Default environment
ENV PORT=5000

# Start Node server (it will spawn Python service)
CMD ["npm", "start"]
