# FinanceBook Backend

Backend API для полнофункционального приложения учета личных финансов, построенный на Node.js, Express, TypeScript и Prisma с поддержкой Docker.

## 🚀 Технологии

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **TypeScript** - Типизированный JavaScript
- **Prisma** - ORM для работы с базой данных
- **SQLite** - База данных (для разработки)
- **JWT** - Аутентификация
- **Multer** - Загрузка файлов
- **bcryptjs** - Хеширование паролей
- **Helmet** - Безопасность заголовков
- **Morgan** - HTTP логирование
- **CORS** - Настройка CORS
- **Docker** - Контейнеризация

## 📁 Структура проекта

```
backend/
├── src/
│   ├── middleware/      # Middleware (auth, error handling)
│   ├── routes/          # API маршруты
│   │   ├── auth.ts      # Аутентификация
│   │   ├── transactions.ts # Транзакции
│   │   ├── categories.ts   # Категории
│   │   ├── accounts.ts     # Счета
│   │   ├── attachments.ts  # Файлы
│   │   ├── history.ts     # История
│   │   ├── currency.ts    # Валюты
│   │   └── settings.ts    # Настройки
│   ├── types/           # TypeScript типы
│   ├── utils/           # Утилиты (JWT, password)
│   └── index.ts         # Точка входа
├── prisma/
│   ├── schema.prisma    # Схема базы данных
│   ├── migrations/      # Миграции
│   └── seed.ts          # Начальные данные
├── uploads/             # Загруженные файлы
├── dist/                # Скомпилированный код
├── Dockerfile           # Docker конфигурация
└── .dockerignore        # Docker ignore файл
```

## 🛠 Установка и запуск

### 1. Установка зависимостей
```bash
npm install
```

### 2. Настройка базы данных
```bash
# Создание базы данных
npx prisma db push

# Заполнение тестовыми данными
npm run db:seed
```

### 3. Запуск в режиме разработки
```bash
npm run dev
```

### 4. Сборка для продакшена
```bash
npm run build
npm start
```

## 📊 API Endpoints

### 🔐 Аутентификация
- `POST /api/auth/register` - Регистрация пользователя
- `POST /api/auth/login` - Вход в систему  
- `GET /api/auth/me` - Получение текущего пользователя

### 💰 Транзакции
- `GET /api/transactions` - Список транзакций с фильтрацией и пагинацией
- `GET /api/transactions/:id` - Получение транзакции по ID
- `POST /api/transactions` - Создание новой транзакции
- `PUT /api/transactions/:id` - Обновление транзакции
- `DELETE /api/transactions/:id` - Удаление транзакции
- `GET /api/transactions/stats` - Статистика транзакций
- `GET /api/transactions/category-stats` - Статистика по категориям
- `GET /api/transactions/monthly-stats` - Месячная статистика

### 🏷️ Категории
- `GET /api/categories` - Список категорий (с поддержкой иерархии)
- `GET /api/categories/:id` - Получение категории по ID
- `POST /api/categories` - Создание категории
- `PUT /api/categories/:id` - Обновление категории
- `DELETE /api/categories/:id` - Удаление категории

### 💳 Счета
- `GET /api/accounts` - Список счетов пользователя
- `GET /api/accounts/:id` - Получение счета по ID
- `GET /api/accounts/currencies` - Получение доступных валют
- `POST /api/accounts` - Создание нового счета
- `PUT /api/accounts/:id` - Обновление счета
- `PATCH /api/accounts/:id/balance` - Обновление баланса счета
- `PATCH /api/accounts/:id/toggle` - Переключение статуса счета
- `DELETE /api/accounts/:id` - Удаление счета
- `POST /api/accounts/transfer` - Перевод между счетами

### 📎 Файлы (Attachments)
- `GET /api/attachments` - Список прикрепленных файлов
- `GET /api/attachments/:id` - Просмотр файла
- `GET /api/attachments/:id/info` - Информация о файле
- `POST /api/attachments/upload` - Загрузка файла
- `GET /api/attachments/:id/download` - Скачивание файла
- `DELETE /api/attachments/:id` - Удаление файла

### 📈 История действий
- `GET /api/history` - История действий пользователя
- `POST /api/history` - Создание записи истории
- `DELETE /api/history/:id` - Удаление записи истории
- `DELETE /api/history` - Очистка всей истории

### 💱 Валюты
- `GET /api/currency/rates` - Получение курсов валют
- `POST /api/currency/convert` - Конвертация валюты на счете

### ⚙️ Настройки
- `GET /api/settings` - Получение настроек пользователя
- `PUT /api/settings/profile` - Обновление профиля
- `PUT /api/settings/settings` - Обновление настроек
- `PUT /api/settings/password` - Смена пароля

## 🔧 Переменные окружения

Создайте файл `.env` на основе `env.example`:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV="development"
CORS_ORIGIN="http://localhost:5173"
MAX_FILE_SIZE=5242880
UPLOAD_PATH="./uploads"
```

## 🗄 База данных

### Схема данных
- **User** - Пользователи системы
- **Transaction** - Финансовые операции (доходы, расходы, переводы)
- **Category** - Категории с поддержкой иерархии
- **Account** - Счета и кошельки (наличные, карты, банки, сбережения, инвестиции, крипто)
- **Attachment** - Прикрепленные файлы (чеки, сканы, документы)
- **History** - История действий пользователя
- **UserSettings** - Настройки пользователя (уведомления, язык, тема)

### Команды Prisma
```bash
# Генерация клиента
npx prisma generate

# Применение изменений схемы
npx prisma db push

# Создание миграции
npx prisma migrate dev

# Просмотр базы данных
npx prisma studio

# Заполнение тестовыми данными
npm run db:seed
```

## 🔐 Безопасность

- JWT токены для аутентификации
- Хеширование паролей с bcrypt
- Валидация входных данных
- CORS настройки
- Helmet для безопасности заголовков
- Ограничения на размер файлов

## 📝 Логирование

- Morgan для HTTP логирования
- Консольные логи для ошибок
- История действий пользователей

## 🚀 Развертывание

### Локальная разработка
1. Установите зависимости: `npm install`
2. Настройте переменные окружения
3. Создайте базу данных: `npx prisma db push`
4. Заполните тестовыми данными: `npm run db:seed`
5. Запустите в режиме разработки: `npm run dev`

### Продакшен
1. Соберите проект: `npm run build`
2. Запустите: `npm start`

### Docker развертывание
```bash
# Сборка и запуск через Docker Compose
docker compose up --build

# Запуск в фоновом режиме
docker compose up -d --build

# Остановка сервисов
docker compose down
```

## 📞 Health Check

- `GET /health` - Проверка состояния сервера
- Возвращает статус, timestamp и информацию об окружении

## 🔄 CORS

Настроен для работы с фронтендом на `http://localhost:3000`

## 🐳 Docker

Проект полностью контейнеризован с поддержкой:
- Multi-stage сборки для оптимизации размера
- Health checks для мониторинга
- Volume mapping для персистентности данных
- Environment variables для конфигурации
