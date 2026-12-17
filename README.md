# Teerth Patel – Full Stack Developer Portfolio

A production-oriented portfolio with a public site, a secure admin dashboard, and a Django REST API.

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide icons, React Router
- **Backend:** Python, Django 5.1, Django REST Framework, Pillow for upload validation
- **Database:** SQLite for local development, PostgreSQL when `DB_NAME` is set

## Project layout

```
portfolio/
├── backend/          Django project (config/, portfolio/, tests/)
├── frontend/         Vite + React + TypeScript app (src/, public/)
└── README.md
```

## 1. Run the backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env          # then export the variables, or set them in your shell
export DJANGO_DEBUG=1         # development only

python manage.py migrate
python manage.py seed_portfolio           # starter content, marked [placeholder]
python manage.py createsuperuser          # admin account (you choose the password)
python manage.py runserver                # http://127.0.0.1:8000
```

Admin accounts must have `is_staff` set. `createsuperuser` sets it for you.

## 2. Run the frontend

```bash
cd frontend
npm install
npm run dev                  # http://localhost:5173 (proxies /api to Django)
```

- Public site: `http://localhost:5173/`
- Admin login: `http://localhost:5173/admin`

## 3. Run the tests

```bash
cd backend
python manage.py test tests
cd ../frontend && npm run build
```

## Admin dashboard

Sign in at `/admin` with the account created by `createsuperuser`. From the dashboard you can:

- Edit personal information, the About text, and the profile photo
- Add, hide or delete projects, and upload project thumbnails
- Add, remove, and delete skill categories and skills
- Read, mark, and delete contact messages
- Upload the resume PDF that the Download Resume buttons serve

Experience, education, and certifications are managed through Django's built-in admin at `/django-admin/` or the `/api/admin/` endpoints.

## Replacing placeholders

Everything marked `[placeholder]` is editable in the admin dashboard or at `/django-admin/`. Before going live, update:

1. Professional email (Profile → Email)
2. Graduation year (Education → end year)
3. Profile photo and project screenshots
4. Project technology lists and key features
5. Skill levels, if you turn on "show skill levels" in site settings
6. `frontend/public/sitemap.xml`, `frontend/public/robots.txt`, and the canonical and Open Graph URLs in `frontend/index.html`, replacing `https://example.com` with your domain

## Security notes

- Secrets come from environment variables only. `DJANGO_SECRET_KEY` is required when `DJANGO_DEBUG` is off.
- Admin login uses session cookies (`HttpOnly`, `Secure` outside debug mode) with CSRF protection. Login is rate limited to 5 attempts per minute per IP.
- Login returns the same error for unknown users and wrong passwords.
- Uploads are checked by content (Pillow for images, `%PDF-` header for resumes) and by size.
- The contact form has a honeypot field, per-IP throttling (5 per hour), and server-side length and content validation.
- Errors share one JSON shape: `{"error": {"code", "message", "fields"}}`.

## Production checklist

- Set `DJANGO_DEBUG=0`, a strong `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, and `DJANGO_CSRF_TRUSTED_ORIGINS`.
- Set `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and `DB_HOST` for PostgreSQL.
- Run `python manage.py collectstatic --noinput` and serve with `gunicorn config.wsgi`.
- Serve media files from object storage or a persistent volume. Most container hosts lose local uploads on redeploy.
- Set `EMAIL_BACKEND` and `CONTACT_NOTIFY_EMAIL` to receive contact form notifications by email.
- Build the frontend with `npm run build` and serve `frontend/dist` from the same domain as `/api` (for example, behind Nginx).

## Status

Phases 1 to 6 are implemented: architecture, public UI, API, admin dashboard, integration, and automated tests (11 backend tests passing; frontend type-checks and builds). Phase 7 (Docker files, CI pipeline, and deployment config) is not included yet.
