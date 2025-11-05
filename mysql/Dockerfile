FROM alpine:3.18 AS sakila

WORKDIR /work
# Alpine tem wget e unzip completos
RUN apk add --no-cache wget unzip && \
    wget -q https://downloads.mysql.com/docs/sakila-db.zip && \
    unzip -q sakila-db.zip

FROM mysql:8.0

# Copia os arquivos SQL do estágio anterior para o diretório de init do MySQL
COPY --from=sakila /work/sakila-db/sakila-schema.sql /docker-entrypoint-initdb.d/01-sakila-schema.sql
COPY --from=sakila /work/sakila-db/sakila-data.sql   /docker-entrypoint-initdb.d/02-sakila-data.sql

# Variáveis padrão (podem ser sobrescritas via docker-compose)
ENV MYSQL_DATABASE=sakila
