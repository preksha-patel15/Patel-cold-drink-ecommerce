---
description: How to run the Patel Cold Drink & Ice Cream application and tests.
---

### 1. Prerequisites
Make sure you have:
- Python 3.10+ installed
- Node.js (v18+) installed
- SQLite

### 2. Start Django Backend Server
Open a terminal in the project directory, navigate to the `backend` directory, activate the virtual environment, and run the development server.

```bash
cd backend
.\venv\Scripts\activate
python manage.py runserver
```
The Django API will be listening on `http://127.0.0.1:8000/`.

### 3. Run Backend Integration Tests
To execute database migrations, permission checks, and order validation tests:
```bash
cd backend
.\venv\Scripts\activate
python manage.py test
```

### 4. Start React Vite Frontend
Open another terminal, navigate to the `frontend` directory, and start the development server.
```bash
cd frontend
npm run dev
```
Open your browser and navigate to `http://localhost:5173/` (or the fallback `http://localhost:5174/` if 5173 is in use).

### 5. Seeding Accounts / Logins
You can re-run the database seeder by activating virtualenv in `backend` and typing:
```bash
python manage.py seed
```

**Seeded Credentials:**
- **Shopkeeper Account:**
  - Login: `shopkeeper@gmail.com`
  - Password: `shopkeeperpassword`
- **Customer Account:**
  - Login: `customer@gmail.com`
  - Password: `customerpassword`
