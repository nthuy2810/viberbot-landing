FROM node:22-alpine AS builder
WORKDIR /build
COPY package.json tsconfig.json tsconfig.build.json ./
RUN npm install --no-audit --no-fund
COPY src ./src
RUN npx tsc -p tsconfig.build.json

FROM node:22-alpine AS runtime
RUN addgroup -S -g 1000 assistant && adduser -S -u 1000 -G assistant assistant
WORKDIR /app
COPY --from=builder /build/dist ./dist
COPY data/landing-facts.json ./data/landing-facts.json
COPY package.json ./package.json
ENV NODE_ENV=production
ENV ASSISTANT_HOST=0.0.0.0
ENV ASSISTANT_PORT=8081
EXPOSE 8081
USER assistant
CMD ["node", "dist/src/server.js"]
