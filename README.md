# TILA GBV reporting and case coordination demo

Hackathon demo for confidential report intake, supervisor review, case assignment, survivor-agreed action plans, and provider progress updates. Use fictional data only.

## Run the browser demo

The default mode uses sample data stored in this browser and does not need the backend.

```powershell
npm ci
npm run dev
```

Open the Vite URL shown in the terminal. Demo sign-ins are `admin@tila.demo` / `Admin123!`, `supervisor@tila.demo` / `Super123!`, and `caseworker@tila.demo` / `Case123!`. Navigate to `/report` for public intake. The local report/case/referral demo persists in browser storage.

## Run with Django API

Install backend dependencies and create the local database:

```powershell
python -m venv backend/.venv
backend/.venv/Scripts/Activate.ps1
pip install -r backend/requirements.txt
cd backend
$env:DJANGO_DEBUG = "true"
$env:DJANGO_SECRET_KEY = "local-development-key"
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

In Django admin at `/admin/`, set the administrator's role to `SUPER_ADMIN`. Create active caseworker accounts with role `CASEWORKER`. Create services and organizations, associate services to organizations, create provider user accounts with role `PROVIDER`, then add those accounts as members of their organization.

In the project root, set `.env` using [.env.example](.env.example), changing `VITE_USE_API=true` and keeping the local API URL. Restart Vite after changing environment variables. Staff sign in using their Django email and password. Public reports are available at `/report` without a staff login.

### API sequence

1. `POST /api/reports/` accepts a public report and returns its reference.
2. `GET /api/reports/staff/` lists reports visible to the signed-in staff member.
3. `POST /api/case/reports/{report_id}/register/` registers an eligible report, records case-management consent, and assigns a caseworker.
4. `GET /api/case/` lists cases; `PATCH /api/case/{case_id}/` saves case status, follow-up, notes, or supervisor assignment.
5. `GET/POST /api/case/{case_id}/action-plan/` reads or creates a survivor-agreed plan. Creating the plan also records referral consent.
6. Provider accounts use `GET /api/case/provider-referrals/` and `PATCH /api/case/provider-referrals/{item_id}/` to see and update only items assigned to their organization.

Providers receive the requested service and action description, not the full intake report. Keep identifying information out of plan descriptions unless the survivor specifically agreed to share it and it is needed for the service.

## Deploy with Render

The root [render.yaml](render.yaml) defines a Django API, PostgreSQL database, and static React site. Push this repository to GitHub, create a new Render Blueprint from it, and deploy. The API service runs migrations and collects static files; the static site rewrites client routes to `index.html`.

During Blueprint setup, Render prompts for `INITIAL_ADMIN_USERNAME`, `INITIAL_ADMIN_EMAIL`, and `INITIAL_ADMIN_PASSWORD`. Use a unique username and a strong password; the first-deploy hook creates this account with the `SUPER_ADMIN` role. After deployment, sign into `https://tila-gbv-api.onrender.com/admin/` with that email and password. Create caseworker accounts, provider accounts, services, and organizations there, then add provider users to their organization.

If Render assigns different service URLs or you use a custom domain, update `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and `VITE_API_BASE_URL` in the Render service settings, then redeploy the frontend. Render Free web services do not provide Shell access, which is why the blueprint bootstraps its first administrator automatically.

The frontend falls back to browser demo storage for a public report if the configured API cannot be reached. It clearly labels that report as browser-only; API validation errors are shown and are not silently saved as server submissions. Staff API screens require a working backend login.

## Configuration

See [.env.example](.env.example). Production uses environment variables for Django's secret key, allowed hosts, CORS origins, and PostgreSQL connection URL. Do not commit real credentials or use real survivor data in this hackathon demo.
