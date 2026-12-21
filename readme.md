# KUKU ZANGU

A poultry management web app for farmers. Track every flock's birds, eggs, sales, and expenses, and see profit per flock and for the whole farm. "Kuku zangu" is Swahili for "my chickens".

![Kuku Zangu dashboard showing farm totals, flock profit charts, and an overview of eggs collected over time](Screenshot (85).png)

## Features

- **Many flocks per farmer.** Each flock has a breed (Kienyeji, Improved Kienyeji, Grade, or any breed you add) and a purpose: Egg or Meat chickens.
- **Automatic bird count.** Current birds = starting birds + birds added - deaths - birds sold. It is always calculated, never typed in by hand.
- **Egg tracking.** Daily egg collection, eggs sold, and eggs in stock (collected minus sold).
- **Mortality records** that reduce the bird count.
- **Bird sales** with price per bird, and **egg sales** with price per tray.
- **Expenses** by category: feed, vaccination, and other.
- **Restocking.** Add birds to an existing flock, with an optional purchase cost.
- **Profit** per flock and across the farm: egg sales + bird sales - expenses (including the cost of birds bought).
- **Dashboard and charts** for farm totals, profit per flock, and eggs collected over time.
- **Data protection rules.** You can't record more deaths or sales than birds in the flock, or sell more eggs than are in stock. Records can't be edited or deleted in a way that breaks those totals.
- **Accounts.** Register and log in with JWT authentication. Each farmer only sees their own data.

## Tech stack

- **Backend:** Django, Django REST Framework, Simple JWT, django-cors-headers
- **Frontend:** React (Vite), React Router, Axios, Recharts
- **Database:** SQLite for local development, PostgreSQL in production

## Project structure

```
KUKU ZANGU PROJECT/
  backend/    Django project (config/) and the farm app (models, serializers, views)
  frontend/   React app (pages, components, API client)
```

## Running it locally

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API runs at `http://127.0.0.1:8000/api/`. Add your breeds (for example Kienyeji, Improved Kienyeji, Grade) from the admin at `/admin/` or from the flock form in the app.

### Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env` with the API address:

```
VITE_API_URL=http://127.0.0.1:8000/api
```

Then start it:

```bash
npm run dev
```

Open `http://localhost:5173`, create an account, and add your first flock.

## API overview

All endpoints are under `/api/` and need a JWT, except register and login.

| Endpoint | Purpose |
| --- | --- |
| `auth/register/`, `auth/login/`, `auth/refresh/` | Accounts and tokens |
| `dashboard/` | Whole-farm totals and a summary of each flock |
| `breeds/` | List and add breeds |
| `flocks/` | Flocks, with calculated bird counts, eggs, income, expenses, and profit |
| `egg-collections/`, `egg-sales/` | Daily eggs collected and eggs sold |
| `mortalities/`, `sales/` | Deaths and bird sales |
| `expenses/`, `additions/` | Expenses and added birds |

Record endpoints can be filtered by flock, for example `/api/sales/?flock=3`.

## How the numbers work

- Bird count, eggs in stock, income, and profit are calculated from the records every time, so they can't drift out of sync.
- Egg prices are stored per tray (30 eggs), and the amount for a sale is `eggs sold x price per tray / 30`.

## Screenshots

![Flock detail](docs/screenshots/flock-detail.png)
![Mobile view](docs/screenshots/mobile.png)

## Possible next steps

- Vaccination reminders based on a schedule
- Feed stock tracking and feed conversion ratio
- Export reports to PDF or CSV
- Multiple users per farm (owner and workers)
- Installable mobile app (PWA) with offline entry

## Author

Built by James Ng'ang'a Kamau as a portfolio project.