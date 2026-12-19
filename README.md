# Playto Community Feed

A production-quality prototype of a community feed application with threaded discussions and a dynamic leaderboard.

## 🌐 Live Demo

> **Frontend**: [https://frontend-eight-amber-64.vercel.app](https://frontend-eight-amber-64.vercel.app)  
> **Backend API**: *Deploy to Railway to get URL*

## Tech Stack

- **Backend**: Django 5.2 LTS + Django REST Framework (token auth)
- **Frontend**: React 19 + Vite 7 + Tailwind CSS
- **Database**: SQLite (local dev) / PostgreSQL (production)

## UI Design

Modern dark theme with glass morphism effects:
- **Gradient background**: Deep blue/purple (`#1a1a2e` → `#0f3460`)
- **Glass cards**: Frosted blur with subtle borders
- **Accent colors**: Violet/Fuchsia gradients
- **Animations**: Smooth fade-in and slide transitions
- **Focus on readability**: High contrast, clear hierarchy

## Features

- 🔐 **Accounts**: Sign up / log in with username + password (token auth); browse logged out
- 📝 **Feed**: Infinite-scrolling feed; create, edit and delete your posts
- 💬 **Threaded Comments**: Reddit-style nested comments with infinite depth; deleting a
  comment with replies leaves a `[deleted]` placeholder so the thread survives
- ⭐ **Gamification**: Karma system (+5 for post likes, +1 for comment likes)
- 🏆 **Leaderboard**: Top 5 users by karma earned in last 24 hours
- 🔒 **Concurrency-safe**: DB-level constraints prevent double likes
- 🧾 **Karma integrity**: unliking, or deleting a post/comment, revokes the karma it earned

## Design Philosophy

> **"Optimized for correctness and clarity over premature caching."**

Key tradeoffs made intentionally:
- Adjacency list over MPTT for fast comment writes
- Dynamic karma aggregation over cached fields for accuracy
- DB constraints over application-level checks for race-condition safety

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 20.19+ or 22.12+
- npm or yarn

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Load demo data (optional). Demo users alice, bob, charlie, diana, eve, frank
# all use the password: community-demo
python seed_data.py

# Create a superuser (optional, for admin)
python manage.py createsuperuser

# Start the development server
python manage.py runserver
```

The API will be available at http://localhost:8000/api/

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will be available at http://localhost:5173/

For a production build against a separately hosted backend, set `VITE_API_URL`
(see `frontend/.env.example`), e.g. in your Vercel project's environment variables.

### Running Tests & Linters

```bash
cd backend
python manage.py test feed
pip install ruff && ruff check .

cd ../frontend
npm run lint
```

CI runs all of these plus a migrations check on every push and PR.

### Production Settings (backend)

| Variable | Purpose |
|----------|---------|
| `DJANGO_DEBUG=False` | Required in production |
| `DJANGO_SECRET_KEY` | Required when debug is off (startup fails without it) |
| `ALLOWED_HOSTS` | Comma-separated hostnames |
| `DATABASE_URL` | PostgreSQL connection string |
| `FRONTEND_URL` | Frontend origin, allowed for CORS/CSRF |

## API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/register/` | POST | – | Create account → `{token, user}` |
| `/api/auth/login/` | POST | – | Log in → `{token, user}` |
| `/api/auth/logout/` | POST | ✔ | Revoke token |
| `/api/auth/me/` | GET | ✔ | Current user + all-time karma |
| `/api/posts/` | GET | – | Feed, cursor-paginated (`{next, previous, results}`) |
| `/api/posts/` | POST | ✔ | Create a post |
| `/api/posts/{id}/` | GET | – | Post with comment tree |
| `/api/posts/{id}/` | PATCH / DELETE | author | Edit / delete a post |
| `/api/posts/{id}/like/` | POST / DELETE | ✔ | Like / unlike a post |
| `/api/posts/{id}/comments/` | GET | – | Comment tree for a post |
| `/api/posts/{id}/comments/` | POST | ✔ | Create a comment (`parent_id` to reply) |
| `/api/comments/{id}/` | DELETE | author | Delete a comment |
| `/api/comments/{id}/like/` | POST / DELETE | ✔ | Like / unlike a comment |
| `/api/leaderboard/` | GET | – | Top users by karma (`?hours=24&limit=5`) |
| `/api/users/{id}/karma/` | GET | – | A user's all-time karma |

Authenticated requests send `Authorization: Token <key>`. Login and registration are
rate-limited to 10/min; everything else to 120/min.

## Project Structure

```
CommunityTalks/
├── backend/
│   ├── config/             # Django project settings
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── feed/               # Main application
│   │   ├── auth_views.py   # Register / login / logout / me
│   │   ├── models.py       # Database models
│   │   ├── services.py     # Business logic
│   │   ├── serializers.py  # DRF serializers
│   │   ├── views.py        # API views
│   │   ├── urls.py         # URL routing
│   │   └── tests.py        # Unit tests
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── Feed.jsx
│   │   │   ├── Post.jsx
│   │   │   ├── CommentTree.jsx
│   │   │   ├── Leaderboard.jsx
│   │   │   ├── CreatePost.jsx
│   │   │   ├── AuthModal.jsx
│   │   │   ├── UserMenu.jsx
│   │   │   └── ui.jsx          # Shared Avatar, icons, button styles
│   │   ├── api.js          # API client (token auth)
│   │   ├── auth.jsx        # AuthProvider / useAuth
│   │   ├── hooks.js        # useLike (optimistic), useFlashError
│   │   ├── utils.js        # timeAgo, avatar colours, helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── README.md
├── EXPLAINER.md
└── docker-compose.yml
```

## Architecture Decisions

See [EXPLAINER.md](EXPLAINER.md) for detailed explanations of:
- Comment tree modeling and N+1 prevention
- Leaderboard query implementation
- AI audit with bug fixes

## License

MIT
