# 🎯 Smart Habit Tracker with Gamification

A full-stack habit tracking application with gamification features — streaks, XP points, levels, and achievements.

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | Spring Boot 3 (Java 17) |
| Database & Auth | Supabase (PostgreSQL) |
| Styling | Vanilla CSS (Glassmorphism) |
| Charts | Recharts |

---

## 📁 Project Structure

```
my-project/
├── backend/          # Spring Boot REST API
│   ├── src/main/java/com/habittracker/
│   │   ├── controller/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── model/
│   │   └── config/
│   └── pom.xml
└── frontend/         # React + Vite SPA
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── services/
    │   ├── context/
    │   └── utils/
    └── package.json
```

---

## ⚙️ Environment Setup

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- A Supabase project

### 1. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Create the following tables in the SQL editor:

```sql
-- profiles
CREATE TABLE profiles (
  id uuid REFERENCES auth.users PRIMARY KEY,
  username TEXT,
  email TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- habits
CREATE TABLE habits (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  frequency TEXT DEFAULT 'daily',
  start_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- habit_logs
CREATE TABLE habit_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  habit_id uuid REFERENCES habits ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users,
  completed_date DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(habit_id, completed_date)
);

-- streaks
CREATE TABLE streaks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  habit_id uuid REFERENCES habits ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_completed_date DATE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- user_points
CREATE TABLE user_points (
  user_id uuid REFERENCES auth.users PRIMARY KEY,
  total_points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- achievements
CREATE TABLE achievements (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  required_type TEXT,  -- 'streak' | 'completions'
  required_value INTEGER
);

-- user_achievements
CREATE TABLE user_achievements (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  achievement_id uuid REFERENCES achievements,
  unlocked_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed default achievements
INSERT INTO achievements (name, description, icon, required_type, required_value) VALUES
  ('First Step', 'Complete your first habit', '👣', 'completions', 1),
  ('7-Day Streak', 'Maintain a 7-day streak', '🔥', 'streak', 7),
  ('10-Day Streak', 'Maintain a 10-day streak', '⚡', 'streak', 10),
  ('30-Day Streak', 'Maintain a 30-day streak', '🌟', 'streak', 30),
  ('50 Completions', 'Complete habits 50 times', '🏅', 'completions', 50),
  ('100 Completions', 'Complete habits 100 times', '💯', 'completions', 100);
```

### 2. Backend Configuration

```bash
cd backend
```

Edit `src/main/resources/application.properties` (or set environment variables):

```properties
# Get from: Supabase → Settings → Database → Connection string → JDBC
spring.datasource.url=jdbc:postgresql://db.YOUR_PROJECT_REF.supabase.co:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=YOUR_DB_PASSWORD

# Get from: Supabase → Settings → API → JWT Secret
supabase.jwt.secret=YOUR_JWT_SECRET

# Get from: Supabase → Settings → API → Service Role Key
supabase.service.role.key=YOUR_SERVICE_ROLE_KEY
supabase.url=https://YOUR_PROJECT_REF.supabase.co
```

Start the backend:
```bash
mvn spring-boot:run
```

The API runs at `http://localhost:8080`.

### 3. Frontend Configuration

```bash
cd frontend
```

Edit `.env`:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
VITE_API_BASE_URL=http://localhost:8080/api
```

Start the frontend:
```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

---

## 🔌 API Documentation

All endpoints require `Authorization: Bearer <supabase-jwt>` header.

### Habits

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/habits` | List all active habits |
| `GET` | `/api/habits/{id}` | Get a single habit |
| `POST` | `/api/habits` | Create a habit |
| `PUT` | `/api/habits/{id}` | Update a habit |
| `DELETE` | `/api/habits/{id}` | Soft-delete a habit |

**Create Habit — Request Body:**
```json
{
  "title": "Morning Run",
  "description": "Run 5km every morning",
  "frequency": "daily",
  "startDate": "2024-01-01"
}
```

### Habit Completion

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/habits/{id}/complete` | Mark a habit as complete |
| `GET` | `/api/habits/{id}/logs` | Get all logs for a habit |
| `GET` | `/api/habits/logs/week` | Get this week's completion logs |

**Complete Habit — Response:**
```json
{
  "log": { "id": "...", "completedDate": "2024-01-15" },
  "streak": { "currentStreak": 5, "longestStreak": 10 },
  "points": { "totalPoints": 150, "level": 2 },
  "newAchievements": [],
  "alreadyCompleted": false
}
```

### Streaks

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/streaks` | Get all streaks for current user |

### Points

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/points` | Get XP and level for current user |

### Achievements

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/achievements` | Get user's unlocked achievements |
| `GET` | `/api/achievements/all` | Get all available achievements |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check (no auth required) |

---

## 🎮 Gamification Rules

| Action | Reward |
|--------|--------|
| Complete a habit | +10 XP |
| Level Up | Every 100 XP |
| 7-day streak | 🔥 Achievement |
| 30-day streak | 🌟 Achievement |
| 100 completions | 💯 Achievement |

---

## 📄 License

MIT
