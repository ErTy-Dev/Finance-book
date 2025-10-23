# Используем официальный Node.js образ
FROM node:18-alpine

# Устанавливаем OpenSSL и wget для Prisma и health check
RUN apk add --no-cache openssl wget

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем все зависимости (включая dev для сборки)
RUN npm ci

# Копируем исходный код
COPY . .

# Копируем .env файл если он существует
COPY .env* ./

# Генерируем Prisma клиент
RUN npx prisma generate

# Собираем проект
RUN npm run build

# Создаем директорию для загрузок
RUN mkdir -p uploads

# Создаем пользователя для безопасности
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

# Меняем владельца файлов
RUN chown -R nodejs:nodejs /app
USER nodejs

# Порт настраивается в docker-compose.yml

# Запускаем приложение
CMD ["npm", "start"]
