FROM php:8.2-apache

# Variáveis
ENV APP_ENV=prod \
    COMPOSER_ALLOW_SUPERUSER=1 \
    APACHE_DOCUMENT_ROOT=/var/www/html/public

# Instala dependências do sistema e extensões PHP
RUN apt-get update \
    && apt-get install -y --no-install-recommends git unzip libicu-dev libzip-dev \
    && docker-php-ext-install intl pdo pdo_mysql opcache \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*

# Ajusta o DocumentRoot
RUN sed -ri 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/000-default.conf /etc/apache2/apache2.conf /etc/apache2/sites-available/default-ssl.conf
RUN bash -lc "echo 'ServerName localhost' > /etc/apache2/conf-available/servername.conf" \
    && a2enconf servername
# Permite uso do .htaccess no diretório public
RUN sed -ri 's!<Directory /var/www/html>!<Directory ${APACHE_DOCUMENT_ROOT}>!g' /etc/apache2/apache2.conf \
    && sed -ri 's!AllowOverride None!AllowOverride All!g' /etc/apache2/apache2.conf

WORKDIR /var/www/html

# Instala Composer
RUN php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');" \
    && php composer-setup.php --install-dir=/usr/local/bin --filename=composer \
    && php -r "unlink('composer-setup.php');"

# Cria projeto Symfony skeleton e instala pacotes necessários
RUN composer create-project symfony/skeleton . --no-interaction --no-progress \
    && composer require symfony/twig-bundle symfony/http-client symfony/asset symfony/runtime --no-interaction --no-progress

# Copia a aplicação (controllers, templates, public assets)
COPY src/ ./src/
COPY templates/ ./templates/
COPY public/ ./public/

# Limpa cache do Symfony e ajusta permissões
RUN php bin/console cache:clear || true \
    && chown -R www-data:www-data /var/www/html \
    && find var -type d -exec chmod 775 {} + || true

# Porta
EXPOSE 80

# Variável de ambiente da API (pode ser sobrescrita pelo docker-compose)
ENV API_BASE_URL="http://localhost:3000/api"

CMD ["apache2-foreground"]
