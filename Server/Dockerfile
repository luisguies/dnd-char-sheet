FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY tsconfig.json ./
COPY src ./src
COPY openapi.json ./
COPY data ./data

RUN npm run build

EXPOSE 4000
CMD ["node", "dist/server.js"]
