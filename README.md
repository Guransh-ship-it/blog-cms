# Blog CMS

Full-stack Blog/CMS application with Django REST Framework backend and React frontend.

## Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 15+

## Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your database credentials and secret key

# Create the database
# psql -U postgres -c "CREATE DATABASE blog_cms;"

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Seed sample categories and tags
python manage.py seed_data

# Start the server
python manage.py runserver
```

Backend runs at http://localhost:8000. Admin panel at http://localhost:8000/admin/.

## Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Start dev server
npm run dev
```

Frontend runs at http://localhost:5173.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register new user |
| POST | `/api/auth/login/` | Login (returns JWT) |
| POST | `/api/auth/refresh/` | Refresh access token |
| GET/PATCH | `/api/auth/me/` | Current user profile |
| GET | `/api/posts/` | List posts (filterable) |
| POST | `/api/posts/` | Create post |
| GET | `/api/posts/{slug}/` | Post detail |
| PATCH/DELETE | `/api/posts/{slug}/` | Update/delete post |
| GET/POST | `/api/posts/{id}/comments/` | List/create comments |
| DELETE | `/api/posts/{id}/comments/{id}/` | Delete comment |
| GET | `/api/categories/` | List categories |
| GET | `/api/tags/` | List tags |

## Architecture

- **Backend**: Django 5.1, DRF, SimpleJWT, django-filter, PostgreSQL
- **Frontend**: React 18, Vite, TanStack Query, React Router, Tailwind CSS v4
- **Auth**: JWT with access (30min) and refresh (7 days) tokens
- **Monitoring**: Prometheus-ready with custom metrics middleware
