# AutoPost AI

SaaS-платформа для автоматической генерации и публикации контента через AI.

## Стек

- **Frontend**: Next.js 14 App Router + Tailwind CSS + TypeScript (порт 3000)
- **Backend**: FastAPI + SQLAlchemy async + aiosqlite + APScheduler (порт 8020)
- **AI**: Claude (`claude-sonnet-4-6`) via Anthropic SDK
- **Bot**: aiogram 3.x (approval flow)
- **Publishers**: Telegram Bot API, WordPress REST API, Meta Graph API (Instagram)

## Быстрый старт

### 1. Заполни `.env`


```bash
cp .env .env.local   # или редактируй .env напрямую
```

```env
ANTHROPIC_API_KEY=sk-ant-...
TELEGRAM_BOT_TOKEN=123456:ABC...
DATABASE_URL=sqlite+aiosqlite:///./autopost.db
SECRET_KEY=your-secret-key
```

### 2. Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8020 --reload
```

API документация: http://localhost:8020/docs

### 3. Frontend

```bash
cd frontend
npm install   # уже сделано если клонируешь
npm run dev   # http://localhost:3000
```

### 4. Approval Bot

```bash
cd bot
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python main.py
```

## API Endpoints

| Method | Path | Описание |
|--------|------|----------|
| GET/POST | `/projects` | Список / создание проектов |
| GET/PUT/DELETE | `/projects/{id}` | Управление проектом |
| GET/POST | `/platforms` | Платформы (Telegram, etc.) |
| GET | `/content-plans` | Контент-планы |
| POST | `/content-plans/generate/{project_id}` | Генерация плана через AI |
| GET | `/posts` | Посты с фильтрацией |
| GET | `/approvals` | Апрувы |
| POST | `/approvals/{id}/action` | Одобрить / отклонить / переписать |
| GET | `/health` | Health check |

## Архитектура

```
.env
├── backend/
│   ├── main.py          # FastAPI app + lifespan
│   ├── config.py        # Settings (pydantic-settings)
│   ├── database.py      # SQLAlchemy async engine
│   ├── models.py        # ORM: users, projects, platforms, content_plans, posts, approvals
│   ├── schemas.py       # Pydantic I/O schemas
│   ├── ai_engine.py     # Claude API: plan gen + post gen + QC (retry x3)
│   ├── publisher.py     # Telegram Bot API publisher
│   ├── scheduler.py     # APScheduler: weekly plans (Mon 07:00) + publish (every 1 min)
│   └── routers/
│       ├── projects.py
│       ├── platforms.py
│       ├── content_plans.py
│       ├── posts.py
│       └── approvals.py
└── bot/
    ├── main.py          # aiogram polling
    ├── config.py
    ├── database.py
    └── handlers.py      # /start + callbacks: approve / rewrite / reject
```

## Режимы публикации

- **`auto`** (default): посты публикуются автоматически по расписанию
- **`preview`**: пост отправляется владельцу в Telegram с кнопками:
  - ✅ Опубликовать → меняет статус на `approved`
  - ✏️ Переписать → AI регенерирует пост
  - ❌ Отклонить → статус `rejected`

## Расписание

- **Каждый понедельник 07:00 UTC** — генерация контент-плана на 7 дней для всех проектов
- **Каждую минуту** — проверка и публикация постов, у которых `scheduled_at <= now`

## Настройка LinkedIn

1. Создай приложение на [LinkedIn Developer Portal](https://www.linkedin.com/developers/)
2. Включи продукты: **Share on LinkedIn** и **Sign In with LinkedIn**
3. Получи `Access Token` через OAuth 2.0 (scope: `w_member_social`, `r_liteprofile`)
4. Вставь в `.env`:
   ```
   LINKEDIN_ACCESS_TOKEN=your_token_here
   ```
5. Токен живёт 60 дней — нужно реализовать refresh flow для продакшена

### Что умеет LinkedInPublisher

| Метод | Описание |
|-------|----------|
| `publish(text, image_url?)` | Текстовый пост через `/v2/ugcPosts` |
| `publish_article(title, content, cover_image_url?)` | Длинная статья через `/v2/articles` |

Изображения загружаются в 2 шага: `registerUpload` → PUT bytes → attach asset URN.

## Настройка X (Twitter)

1. Создай проект на [developer.twitter.com](https://developer.twitter.com/)
2. Включи **Read and Write** permissions (OAuth 1.0a User Context обязателен для POST /2/tweets)
3. Сгенерируй 4 ключа: API Key, API Secret, Access Token, Access Secret
4. Вставь в `.env`:
   ```
   X_API_KEY=...
   X_API_SECRET=...
   X_ACCESS_TOKEN=...
   X_ACCESS_SECRET=...
   ```

### Что умеет XPublisher

| Метод | Описание |
|-------|----------|
| `publish_tweet(text)` | Одиночный твит ≤ 280 символов |
| `publish_thread(tweets)` | Тред 2-7 твитов, каждый reply к предыдущему |

OAuth 1.0a подпись строится локально (HMAC-SHA1) — без зависимости от `tweepy`.

## AI Engine — новые генераторы

| Функция | Описание |
|---------|----------|
| `generate_linkedin_post(topic, niche, keywords)` | Проф. пост ≤ 1300 символов, без хештегов |
| `generate_x_post(topic, niche, keywords, as_thread)` | Твит ≤ 280 символов или тред 5 твитов |
| `generate_linkedin_article(topic, niche, audience)` | Thought Leadership: заголовок + 5 секций + вывод |

## Тарифный план B2B ($149/мес)

- LinkedIn + X (только эти 2 платформы)
- 60 постов / месяц
- Безлимит Thought Leadership статей
- LinkedIn Article Publisher
- X Thread Generator
- B2B AI-промпты
