# --- Build stage ---
FROM node:20-alpine AS build

WORKDIR /app

# Dependências do sistema (opcional) para prisma e build
RUN apk add --no-cache bash openssl

# Copia package.json e lockfile
COPY package.json ./

# Instala dependências (dev incluídas para compilar TS)
RUN npm install

# Copia fontes, prisma e configurações
COPY tsconfig.json ./
COPY jest.config.js ./
COPY prisma ./prisma
COPY src ./src

# Gera Prisma Client (não requer conexão com DB)
RUN npm run prisma:generate

# Compila TypeScript
RUN npm run build

# --- Runtime stage ---
FROM node:20-bullseye-slim AS runtime

WORKDIR /app

ENV NODE_ENV=production

# Dependências necessárias no runtime (OpenSSL/CA)
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Copia apenas o necessário
COPY package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
# Copia arquivos de teste para poder executá-los
COPY --from=build /app/src ./src
COPY --from=build /app/jest.config.js ./jest.config.js
COPY --from=build /app/tsconfig.json ./tsconfig.json

# Porta
EXPOSE 3000

# Comando
CMD ["node", "dist/index.js"]
