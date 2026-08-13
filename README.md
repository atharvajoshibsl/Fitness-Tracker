<div align="center">

# 💪 Fitness Tracker

**A full-stack personal fitness & nutrition companion** — built with React, Vite and Express, deployed on Vercel with a serverless API and Neon Postgres for data persistence. Installable as a PWA on mobile.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Postgres](https://img.shields.io/badge/Neon_Postgres-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)](https://web.dev/progressive-web-apps/)

🔗 **[Live App](https://fitness-tracker-delta-flax.vercel.app/)**

</div>

---

## 📌 Features

- 🔐 Lightweight multi-profile login (no passwords — pick a profile and go)
- 🍽️ Daily nutrition tracking with a **300+ item Indian food database**
- ⚡ "Quick Add" for common foods and saveable custom meal **combos**
- 🧠 **Smart Insights** engine — personalized recommendations (protein suggestions, calorie-deficit alerts, cheat-day tracking) generated from logged history
- 🏋️ Structured weekly workout plan with per-exercise sets, reps and progressive-overload tips
- 📊 Progress dashboard — daily streaks, 30-day training calendar heatmap, weekly summary
- 💧 Water intake tracking
- 📱 Installable PWA with offline app-shell caching
- ☁️ Serverless backend on Vercel, backed by Neon Postgres
- 🔄 One-command migration script from local JSON storage to production Postgres

---

## 🛠 Tech Stack

| Category | Technology |
|---|---|
| **Frontend** | React 19, Vite, React Router |
| **Charts/UI** | Recharts, Lucide Icons |
| **Backend (local dev)** | Express (`server/index.cjs`) |
| **Backend (production)** | Vercel Serverless Functions (`api/index.js`) |
| **Database** | Neon Postgres (serverless) |
| **Local storage fallback** | `data.json` |
| **PWA** | vite-plugin-pwa (Workbox) |
| **Hosting** | Vercel |

---

## 🏗 Architecture

```mermaid
flowchart TD
    A["📱 React + Vite Frontend"] -->|"/api/* (relative URLs)"| B{Environment}
    B -->|Local Dev| C["🖥️ Express Server (server/index.cjs)"]
    B -->|Production| D["☁️ Vercel Serverless Function (api/index.js)"]
    C --> E["📄 data.json"]
    D --> F["🗄️ Neon Postgres"]

    G["🔄 migrate-to-neon.js"] -.->|one-time migration| E
    G -.-> F

    style A fill:#61DAFB,color:#000
    style D fill:#000,color:#fff
    style F fill:#336791,color:#fff
    style G fill:#F46800,color:#fff
```

The frontend code is identical between local and production — it always calls relative `/api/...` routes. Vite proxies those to the local Express server in development; Vercel rewrites them to the serverless function in production. This means zero frontend code changes are needed to switch environments.

---

## 📱 Screenshots

### Profile Selection
![Profile Selection](docs/images/profile-selection.png)

### Dashboard — Workout & Daily Overview
![Dashboard](docs/images/dashboard-workout.png)

### Nutrition Tracking
![Nutrition Tracking](docs/images/nutrition-tracking.png)

### Quick Add & Food Search
![Quick Add](docs/images/quick-add-food.png)

### Progress — 30-Day Training Calendar
![Progress Overview](docs/images/progress-overview.png)

### Weekly Summary
![Weekly Summary](docs/images/weekly-summary.png)

---

## 📂 Project Structure

```
Fitness-Tracker
├── api
│   └── index.js              # Vercel serverless API entrypoint
├── lib
│   └── db.js                 # Neon Postgres client + schema bootstrap
├── server
│   ├── index.cjs             # Local dev Express server
│   └── data.json             # Local JSON data store
├── scripts
│   └── migrate-to-neon.js    # One-time JSON → Postgres migration
├── src
│   ├── components
│   │   ├── Layout.jsx
│   │   ├── SmartInsights.jsx # Recommendation engine
│   │   ├── Skeleton.jsx
│   │   └── Tooltip.jsx
│   ├── contexts
│   │   └── AuthContext.jsx   # Profile-based session handling
│   ├── data
│   │   ├── indianFoodDb.js   # 300+ item food database
│   │   ├── mealPlan.js
│   │   └── workoutPlan.js
│   ├── pages
│   │   ├── Dashboard.jsx
│   │   ├── Progress.jsx
│   │   ├── Settings.jsx
│   │   └── Login.jsx
│   ├── utils
│   │   └── storage.js        # API/local storage abstraction
│   ├── App.jsx
│   └── main.jsx
├── public                    # PWA icons, favicon
├── vite.config.js            # PWA + dev proxy config
├── vercel.json                # Vercel routing/build config
└── package.json
```

---

## 🔄 How It Works

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend
    participant API as API (Express / Serverless)
    participant DB as Storage (data.json / Neon)

    U->>F: Select profile & log in
    F->>API: GET /api/users
    API->>DB: Fetch profiles
    DB-->>API: Profile list
    API-->>F: Render profiles

    U->>F: Log food / workout
    F->>API: POST /api/log
    API->>DB: Persist entry
    F->>F: SmartInsights recalculates recommendations
    F-->>U: Updated dashboard + insights
```

---

## ▶ Running Locally

**Clone the repository**

```bash
git clone https://github.com/atharvajoshibsl/Fitness-Tracker.git
cd Fitness-Tracker
```

**Install dependencies**

```bash
npm install
```

**Run the app** (starts both the Express server and Vite dev server)

```bash
npm run dev
```

The app will be available at `http://localhost:5173`, proxying API calls to the local Express server on `http://localhost:3001`.

---

## ☁️ Deployment

Deployed on **Vercel** with **Neon Postgres**. Full step-by-step deployment instructions (Neon setup, environment variables, migration) are in [`DEPLOY.md`](DEPLOY.md).

Quick summary:

```bash
# 1. Create a Neon Postgres project, copy the connection string
# 2. Add DATABASE_URL to your local .env.local (optional, for migration)
npm run migrate:neon

# 3. Push to GitHub, import into Vercel, set DATABASE_URL env var
# 4. Every push to main auto-deploys
```

---

## 🚀 Future Enhancements

- [ ] Social/shared progress leaderboard between profiles
- [ ] Custom workout plan builder
- [ ] Barcode-based food lookup
- [ ] Push notifications for meal/workout reminders
- [ ] Export progress data (CSV/PDF)
- [ ] Dark/light theme toggle

---

## 👨‍💻 Author

**Atharva Joshi**
*Automation Test Engineer*

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/atharvajoshibsl)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/atharva-joshi-a624641ba/)

---

<div align="center">

### ⭐ Star this repo if it helped you!

</div>
