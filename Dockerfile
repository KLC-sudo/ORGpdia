# PDIA — multi-stage build. Node 24 to match package.json engines.
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/icons ./icons/
COPY server.js auth.js security.js analytics.js content.json ./
EXPOSE 3000
CMD ["node", "server.js"]
