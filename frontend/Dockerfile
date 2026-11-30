FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# A imagem final só leva o Node, o servidor e o build: o servidor não tem dependências.
FROM node:26-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json server.mjs ./
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]
