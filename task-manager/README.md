# Интеллектуальный менеджер задач

## Описание

Веб-приложение для управления задачами с AI-ассистентом. Позволяет создавать, редактировать и удалять задачи с поддержкой фильтрации и полнотекстового поиска. Включает LLM-сервис для декомпозиции задач, определения приоритетов и категоризации.

**Backend**: Django 5 + Django REST Framework + django-filter + PostgreSQL
**Frontend**: React 18 + Vite + TypeScript + TanStack Query + TailwindCSS
**База данных**: PostgreSQL 15

## Установка

### Предварительные требования

- Docker и Docker Compose
- Node.js 18+ (для локальной разработки frontend)
- Python 3.11+ (для локальной разработки backend)

### Быстрый старт

```bash
# Клонирование репозитория и переход в директорию проекта
cd task-manager

# Создание .env файлов из примеров
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

## Запуск

### Docker Compose (рекомендуется)

```bash
docker compose up --build
```

После запуска:
- Backend API: http://localhost:8000
- Frontend: http://localhost:3000
- PostgreSQL: localhost:5432

### Локальная разработка

```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver

# Frontend
cd frontend
npm install
npm run dev
```

## Архитектура

### Backend

- **models.py**: Модель Task с полями id (UUID), title, description, priority, status, due_date, timestamps
- **serializers.py**: Валидация и преобразование данных
- **filters.py**: django-filter + PostgreSQL Full Text Search
- **views.py**: CRUD через ModelViewSet
- **services/llm.py**: Mock LLM с Pydantic-валидацией

### Frontend

- **api/client.ts**: Axios instance с interceptors
- **api/tasks.ts**: React Query hooks
- **components/**: TaskList, TaskForm, TaskItem, FilterBar, LLMPromptUI, Modal
- **hooks/useToast.tsx**: Toast-уведомления
- **utils/validation.ts**: Zod-схемы

### API Endpoints

- `GET /api/v1/tasks/` - Список задач (фильтрация, пагинация, поиск)
- `POST /api/v1/tasks/` - Создание задачи
- `GET /api/v1/tasks/{id}/` - Детали задачи
- `PATCH /api/v1/tasks/{id}/` - Обновление задачи
- `DELETE /api/v1/tasks/{id}/` - Удаление задачи
- `POST /api/v1/tasks/llm_suggest/` - AI-операции

## Ограничения

1. LLM-сервис работает в режиме mock-заглушки без реальных API-ключей
2. Нет аутентификации и авторизации (для демо-целей)
3. PostgreSQL Full Text Search требует расширения unaccent для русского языка
4. Нет тестов (test suite не включён в scaffold)

## Future Work

- Аутентификация через JWT или OAuth2
- Команды и проекты для группировки задач
- Реальная интеграция с LLM API (OpenAI, Anthropic)
- Drag-and-drop доска задач (Kanban)
- Уведомления и напоминания
- Экспорт в CSV/Excel
- Тесты с pytest + Jest/Testing Library

## Команды docker compose up --build

```bash
docker compose up --build -d
docker compose logs -f
docker compose down
```