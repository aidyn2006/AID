# All in Deal

Минимальный full-stack маркетплейс:

- Spring Boot backend на Java 17
- React frontend на Vite
- JWT-регистрация и авторизация
- PostgreSQL в Docker

## Запуск в Docker

```bash
docker compose up --build
```

После старта:

- Frontend: http://localhost:8081
- Backend API: http://localhost:8080
- Health: http://localhost:8080/api/health

## Локальный запуск без Docker

Backend:

```bash
mvn spring-boot:run
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/products`
