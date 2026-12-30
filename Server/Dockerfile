FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY tsconfig.json ./
COPY src ./src
COPY openapi.json ./
COPY data ./data

RUN npm run build
RUN npm prune --omit=dev

EXPOSE 4000
CMD ["node", "dist/server.js"]
