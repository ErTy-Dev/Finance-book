# FinanceBook Backend

Backend API для приложения FinanceBook, построенный на Node.js, Express, TypeScript и Prisma.

## 🚀 Технологии

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **TypeScript** - Типизированный JavaScript
- **Prisma** - ORM для работы с базой данных
- **SQLite** - База данных (для разработки)
- **JWT** - Аутентификация
- **Multer** - Загрузка файлов
- **bcryptjs** - Хеширование паролей

## 📁 Структура проекта

```
backend/
├── src/
│   ├── controllers/     # Контроллеры
│   ├── middleware/      # Middleware
│   ├── routes/          # Маршруты API
│   ├── services/        # Бизнес-логика
│   ├── types/           # TypeScript типы
│   ├── utils/           # Утилиты
│   └── index.ts         # Точка входа
├── prisma/
│   ├── schema.prisma    # Схема базы данных
│   └── seed.ts          # Начальные данные
├── uploads/             # Загруженные файлы
└── dist/                # Скомпилированный код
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

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Текущий пользователь

### Транзакции
- `GET /api/transactions` - Список транзакций
- `GET /api/transactions/:id` - Транзакция по ID
- `POST /api/transactions` - Создание транзакции
- `PUT /api/transactions/:id` - Обновление транзакции
- `DELETE /api/transactions/:id` - Удаление транзакции

### Категории
- `GET /api/categories` - Список категорий
- `GET /api/categories/:id` - Категория по ID
- `POST /api/categories` - Создание категории
- `PUT /api/categories/:id` - Обновление категории
- `DELETE /api/categories/:id` - Удаление категории

### Счета
- `GET /api/accounts` - Список счетов
- `GET /api/accounts/:id` - Счет по ID
- `POST /api/accounts` - Создание счета
- `PUT /api/accounts/:id` - Обновление счета
- `PATCH /api/accounts/:id/balance` - Обновление баланса
- `DELETE /api/accounts/:id` - Удаление счета

### Цели
- `GET /api/goals` - Список целей
- `GET /api/goals/:id` - Цель по ID
- `POST /api/goals` - Создание цели
- `PUT /api/goals/:id` - Обновление цели
- `PATCH /api/goals/:id/progress` - Обновление прогресса
- `DELETE /api/goals/:id` - Удаление цели

### Файлы
- `GET /api/attachments` - Список файлов
- `GET /api/attachments/:id` - Файл по ID
- `POST /api/attachments/upload` - Загрузка файла
- `GET /api/attachments/:id/download` - Скачивание файла
- `DELETE /api/attachments/:id` - Удаление файла

### История
- `GET /api/history` - История действий
- `GET /api/history/:id` - Запись истории по ID
- `POST /api/history` - Создание записи
- `DELETE /api/history/:id` - Удаление записи
- `DELETE /api/history` - Очистка всей истории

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
- **User** - Пользователи
- **Transaction** - Финансовые операции
- **Category** - Категории (с поддержкой иерархии)
- **Account** - Счета и кошельки
- **Goal** - Финансовые цели
- **Attachment** - Прикрепленные файлы
- **History** - История действий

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

1. Установите зависимости: `npm install`
2. Настройте переменные окружения
3. Создайте базу данных: `npx prisma db push`
4. Заполните тестовыми данными: `npm run db:seed`
5. Соберите проект: `npm run build`
6. Запустите: `npm start`

## 📞 Health Check

- `GET /health` - Проверка состояния сервера

## 🔄 CORS

Настроен для работы с фронтендом на `http://localhost:5173`
