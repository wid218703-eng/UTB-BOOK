FROM php:8.3-cli
RUN apt-get update && apt-get install -y libpq-dev unzip git && docker-php-ext-install pdo_pgsql pgsql
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer
WORKDIR /var/www/html
COPY . .
RUN composer install --no-dev --optimize-autoloader && sed -i 's/\r$//' start.sh && chmod +x start.sh
CMD ["./start.sh"]
