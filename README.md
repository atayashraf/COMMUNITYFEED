# Playto Community Feed

Playto Community Feed is a community discussion platform prototype where users can create posts, join threaded discussions, and compete on a leaderboard based on their activity.

The goal of this project was to build a simple, scalable community feed system with clean architecture and a modern UI.

## 🌐 Live Demo

Frontend: https://frontend-eight-amber-64.vercel.app

## Tech Stack

- **Backend:** Django 5.2 LTS, Django REST Framework (token authentication)
- **Frontend:** React 19, Vite 7, Tailwind CSS
- **Database:** SQLite (development), PostgreSQL (production)

## Features

- 🔐 **Accounts** – Sign up and log in with a username and password; anyone can browse logged out
- 📝 **Post Feed** – Create, edit, delete and like posts, with infinite scrolling
- 💬 **Threaded Comments** – Reddit-style nested comment system; deleting a comment that has replies leaves a "Comment deleted" placeholder so the thread survives
- ⭐ **Karma System** – +5 for a like on your post, +1 for a like on your comment
- 🏆 **Leaderboard** – Top 5 users based on karma earned in the last 24 hours
- 🔒 **Safe Likes System** – Database constraints prevent duplicate likes
- 🌗 **Light & dark mode** – Clean, minimal UI that follows your system setting

## Design Approach

This project focuses on correctness and clean architecture rather than premature optimization.

- Uses adjacency list structure for comment threads
- Dynamic karma calculation to keep scores accurate (unliking or deleting content revokes its karma)
- Database-level constraints to avoid race conditions

## Running the Project

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python seed_data.py          # optional demo data
python manage.py runserver
```

Demo users from `seed_data.py`: `alice`, `bob`, `charlie`, `diana`, `eve`, `frank`, all with the password `community-demo`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Requires Node.js 20.19+ or 22.12+.

### Tests & Linting

```bash
cd backend && python manage.py test feed && ruff check .
cd frontend && npm run lint
```

## Deployment

- **Frontend (Vercel):** set `VITE_API_URL` to the backend's URL (see `frontend/.env.example`).
- **Backend:** set `DJANGO_DEBUG=False`, `DJANGO_SECRET_KEY`, `ALLOWED_HOSTS`, `DATABASE_URL` and `FRONTEND_URL`.

## API Overview

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register/`, `/api/auth/login/` | POST | Create account / log in → `{token, user}` |
| `/api/auth/logout/`, `/api/auth/me/` | POST / GET | Log out / current user |
| `/api/posts/` | GET / POST | Feed (cursor-paginated) / create post |
| `/api/posts/{id}/` | GET / PATCH / DELETE | Post with comments / edit / delete |
| `/api/posts/{id}/like/` | POST / DELETE | Like / unlike a post |
| `/api/posts/{id}/comments/` | GET / POST | Comment tree / add comment |
| `/api/comments/{id}/` | DELETE | Delete your comment |
| `/api/comments/{id}/like/` | POST / DELETE | Like / unlike a comment |
| `/api/leaderboard/` | GET | Top users by karma (last 24h) |

Authenticated requests send `Authorization: Token <key>`. See [EXPLAINER.md](EXPLAINER.md) for design details.
