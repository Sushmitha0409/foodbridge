# FoodBridge

A web platform that connects surplus food donors (restaurants, function halls, households) with verified NGOs and individuals in Hyderabad, using a live map and distance search.

**Live demo:** [add your Vercel link after deployment]
**Demo logins:** [add after deployment]

## Features

- Three roles: **donor**, **receiver (NGO)** and **admin**, each with its own pages
- JWT login with automatic token refresh
- Donors post food with a pickup deadline and location
- Receivers search by radius on a **Leaflet map**, sorted by distance
- Only **admin-verified** receivers can request food
- Donors approve one request, which automatically rejects the others
- Race-safe approvals using database transactions and row locking
- Expiry command that closes old listings and rejects their pending requests
- Admin dashboard with statistics and NGO verification

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Axios, React-Leaflet |
| Backend | Django, Django REST Framework, Simple JWT |
| Database | MySQL |
| Maps | Leaflet with OpenStreetMap |

## Screenshots

| | |
|---|---|
| ![Map](docs/screenshots/04-map.png) | ![Requests](docs/screenshots/05-requests.png) |
| ![Post food](docs/screenshots/03-post-food.png) | ![Admin](docs/screenshots/06-admin.png) |

## How it works

```
React (Vite)  --JSON + JWT-->  Django REST API  -->  MySQL
```

1. A donor posts food with latitude, longitude and a pickup deadline.
2. A receiver sends their location. The API filters by a bounding box, then calculates the exact distance with the Haversine formula and returns results nearest first.
3. A verified receiver requests the food. The donor approves one request inside a transaction that locks the listing row, so two approvals can never both succeed.
4. The donor marks the food as collected.

## Main API endpoints

| Method | Endpoint | Who |
|---|---|---|
| POST | `/api/auth/register/`, `/api/auth/login/` | Everyone |
| GET | `/api/listings/nearby/?lat=&lng=&radius=` | Logged-in users |
| POST | `/api/listings/` | Donors |
| POST | `/api/claims/` | Verified receivers |
| POST | `/api/claims/{id}/approve/`, `reject/`, `collect/` | Owning donor |
| GET | `/api/admin/stats/` | Admin |
| POST | `/api/admin/receivers/{id}/verify/` | Admin |

## Run it locally

```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
# create backend/.env with SECRET_KEY, DEBUG=True and the DB_* settings
python manage.py migrate
python manage.py runserver

# Frontend (second terminal)
cd frontend
npm install
npm run dev
```

## Tests

Five scripts in `backend/` call the running API and check about 60 rules, including role permissions, distance sorting, the claim flow and a concurrency test. Example: `python test_claims.py`.

## Design decisions

- **Bounding box first, then Haversine:** a cheap range filter reduces the rows before the exact distance maths. [add your benchmark result]
- **Row locking on approval:** `select_for_update()` inside a transaction. [add your concurrency result]
- **Permissions in the API, not only the UI:** hidden buttons are a convenience, DRF permission classes are the real security.
- **Soft delete:** cancelling a listing changes its status so history is kept.

## Limitations and future work

- Distance is in a straight line, not by road
- Notifications by email or WhatsApp
- Volunteer role for pickup and delivery
- Telugu and Hindi language support
- PostgreSQL with PostGIS for very large datasets

## Author

[Your name] · [LinkedIn] · [Email]