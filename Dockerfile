FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
RUN npm prune --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/www ./www
RUN npm install -g http-server
EXPOSE 4300
CMD ["http-server", "www", "-p", "4300", "-a", "0.0.0.0", "-c-1"]
