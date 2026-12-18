# ResuMatch — Admin Portal

ResuMatch is a resume-to-job matching platform with three user types: **Job Seekers**, **Job Givers** (companies/employers), and **Admins**. This repository contains the complete **Admin Portal** built with **React 18 + Vite 5 + Bootstrap 5** on the frontend and **Node.js (ES Modules) + Express + Mongoose (MongoDB)** on the backend.

---

## 1. Project Structure

```text
FYP/
├── backend/
│   ├── config/db.js
│   ├── controllers/adminController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── requireRole.js
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Application.js
│   │   ├── Employer.js
│   │   ├── Job.js
│   │   ├── MatchingSettings.js
│   │   ├── Resume.js
│   │   └── User.js
│   ├── routes/adminRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/api.js
        ├── components/
        │   ├── Badge.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── Sidebar.jsx
        │   ├── StatCard.jsx
        │   ├── Table.jsx
        │   ├── ToastMessage.jsx
        │   └── Topbar.jsx
        ├── data/mock.js
        ├── layouts/AdminLayout.jsx
        ├── pages/
        │   ├── AdminLogin.jsx
        │   ├── AdminManagement.jsx
        │   ├── Applications.jsx
        │   ├── JobApprovals.jsx
        │   ├── JobGivers.jsx
        │   ├── JobSeekers.jsx
        │   ├── Overview.jsx
        │   └── Settings.jsx
        ├── utils/rbac.js
        ├── App.jsx
        ├── index.css
        └── main.jsx
```

---

## 2. Roles & Permissions (RBAC)

Enforced on **both** the React frontend (UI visibility, disabled actions, warning alerts) and the Express backend (`requireRole(...roles)` middleware).

| Role | What They Can Do |
|---|---|
| `super_admin` | Full access: view Overview, add/edit/block/delete Admins, approve/reject Job Givers, approve/reject Jobs, block/unblock Job Seekers, accept/reject Applications, and update Matching Settings. |
| `sector_admin` | View all dashboards/lists; **approve/reject Job Posts**; **accept/reject Applications**. Cannot manage admins, approve companies, block job seekers, or edit settings. |
| `employer_admin` | View all dashboards/lists; **approve/reject Job Givers (companies)**; **accept/reject Applications**. Cannot manage admins, approve jobs, block job seekers, or edit settings. |
| `user_admin` | View all dashboards/lists; **block/unblock Job Seekers**. Cannot manage admins, approve companies/jobs, decide applications, or edit settings. |
| `viewer_admin` | Strict read-only access: can view Overview, Job Givers, Job Approvals, Job Seekers, Applications, and Settings, with **all action buttons disabled**. |

---

## 3. Environment Variables

Create or edit `backend/.env` (an example template is at `backend/.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/resumatch
JWT_SECRET=replace_with_a_strong_random_secret_key
CLIENT_URL=http://localhost:5173

# Initial Super Admin Seed Credentials
SUPER_ADMIN_NAME=Super Admin
SUPER_ADMIN_EMAIL=admin@resumatch.io
SUPER_ADMIN_PASSWORD=Admin@12345
```

---

## 4. Database Setup (MongoDB)

You can use either **Local MongoDB** or **MongoDB Atlas (Cloud)**.

### Option A: Local MongoDB (Windows)
1. Download and install **MongoDB Community Server** (and optionally **MongoDB Compass**) from the official MongoDB website.
2. During installation, select **Install MongoDB as a Service**.
3. Verify the service is running on `mongodb://127.0.0.1:27017`.
4. Keep `MONGO_URI=mongodb://127.0.0.1:27017/resumatch` in `backend/.env`.

### Option B: MongoDB Atlas (Free Cloud Tier)
1. Create a free account at [mongodb.com/atlas](https://www.mongodb.com/atlas) and deploy a free **M0** cluster.
2. Under **Database Access**, create a database user with username & password.
3. Under **Network Access**, add your IP address (or `0.0.0.0/0` for development).
4. Click **Connect -> Drivers** and copy your connection string.
5. Paste it into `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/resumatch?retryWrites=true&w=majority
   ```

---

## 5. Setup & Running the Project

### Step 1: Install Backend Dependencies & Seed Database
```bash
cd backend
npm install
npm run seed
npm run dev
```

Running `npm run seed` creates:
- The initial `super_admin` from `.env` (`admin@resumatch.io` / `Admin@12345` by default)
- Demo admins for each RBAC role (`sector@resumatch.io`, `employer@resumatch.io`, `user@resumatch.io`, `viewer@resumatch.io` — password: `Demo@12345`)
- Sample Job Seekers, Resumes, Job Givers, Jobs, Applications, and default `MatchingSettings`.

### Step 2: Install Frontend Dependencies & Start Vite
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```

Open your browser at `http://localhost:5173` and sign in at `/admin/login`.
