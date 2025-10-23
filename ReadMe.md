# Docker Setup для Finance Book

## Структура проекта

```
finance-book/
├── backend/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── ...
├── frontend/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── ...
├── docker-compose.yml
└── DOCKER_README.md
```

## Команды для запуска

### Сборка и запуск всех сервисов
```bash
# Новая версия Docker (рекомендуется)
docker compose up --build

# Старая версия Docker Compose
docker-compose up --build
```

### Запуск в фоновом режиме
```bash
# Новая версия Docker
docker compose up -d --build

# Старая версия Docker Compose
docker-compose up -d --build
```

### Остановка сервисов
```bash
# Новая версия Docker
docker compose down

# Старая версия Docker Compose
docker-compose down
```

### Просмотр логов
```bash
# Все сервисы
docker compose logs
# или
docker-compose logs

# Конкретный сервис
docker compose logs backend
docker compose logs frontend
# или
docker-compose logs backend
docker-compose logs frontend
```

### Пересборка конкретного сервиса
```bash
# Новая версия Docker
docker compose up --build backend
docker compose up --build frontend

# Старая версия Docker Compose
docker-compose up --build backend
docker-compose up --build frontend
```

## Порты

- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:3000 (или http://localhost)
  
## Переменные окружения

Создайте файл `.env` в корне проекта


## Полезные команды

### Очистка Docker
```bash
# Удалить все неиспользуемые контейнеры, сети, образы
docker system prune -a

# Удалить только неиспользуемые образы
docker image prune -a
```

### Вход в контейнер
```bash
# Backend контейнер
docker exec -it finance-book-backend sh

# Frontend контейнер
docker exec -it finance-book-frontend sh
```

## Разработка

Для разработки рекомендуется использовать отдельные команды:

```bash
# Backend (в папке backend/)
npm run dev

# Frontend (в папке frontend/)
npm run dev
```

Docker setup предназначен для продакшн развертывания.
