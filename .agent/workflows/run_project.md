---
description: How to run Patel Cold Drink & Ice Cream website
---

Follow these steps to run both the Django backend server and Vite React frontend locally.

### Prerequisites
Make sure you have Python (version 3.10+) and Node.js (version 20+) installed on your machine.

---

### Step 1: Run the Django Backend Server

1. Open a terminal or Command Prompt window.
2. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
3. Activate the Python virtual environment:
   - **On Windows (PowerShell/CMD)**:
     ```powershell
     .\venv\Scripts\activate
     ```
   - **On macOS/Linux**:
     ```bash
     source venv/bin/activate
     ```
4. Run database migrations to make sure the schema is created:
   ```bash
   python manage.py migrate
   ```
5. Seed the database with the menu categories and default products:
   ```bash
   python manage.py seed
   ```
6. Start the development server:
   ```bash
   python manage.py runserver
   ```
   The backend will now be live on `http://127.0.0.1:8000/`. You can navigate to `http://127.0.0.1:8000/api/products/` or `http://127.0.0.1:8000/admin/` to verify it.

---

### Step 2: Run the React Frontend App

1. Open a **second, separate** terminal window.
2. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
3. Start the node dev server:
   ```bash
   npm run dev
   ```
4. The frontend will now be running on `http://localhost:5173/`. Open this URL in your web browser.

---

### Step 3: Verify the Integrations
- Once both servers are running:
  - Scroll down to **Our Specialities**. The products should load dynamically from the Django API (you will see category tabs like "Cold Drinks", "Ice Cream", etc.).
  - Fill out the **Contact Form** and submit it. The form sends data and saves it in the SQLite database under the `ContactMessage` model on the Django backend.
