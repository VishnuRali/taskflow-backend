# TaskFlow Backend

A Node.js + Express + MongoDB backend for the Task Management App.

---

## What's included

| File | What it does |
|---|---|
| `server.js` | Starts the server, connects to MongoDB, sets up Socket.io |
| `models/User.js` | User schema (name, email, hashed password) |
| `models/Task.js` | Task schema (title, status, priority, etc.) |
| `middleware/auth.js` | Checks JWT token on protected routes |
| `routes/auth.js` | Register & Login endpoints |
| `routes/tasks.js` | Full CRUD for tasks + real-time events |

---

## Setup — step by step

### Step 1: Install Node.js
Download from https://nodejs.org (choose the LTS version)

### Step 2: Get a free MongoDB database
1. Go to https://mongodb.com/atlas and create a free account
2. Create a free cluster (M0)
3. Click **Connect** → **Drivers** → copy the connection string
4. It looks like: `mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/`

### Step 3: Set up the project
```bash
# Go into the project folder
cd taskflow-backend

# Install all dependencies
npm install

# Copy the example env file
cp .env.example .env
```

### Step 4: Edit the .env file
Open `.env` and fill in your values:
```
MONGO_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/taskflow
JWT_SECRET=make_this_a_long_random_string_like_abc123xyz789
PORT=5000
CLIENT_URL=http://localhost:3000
```

### Step 5: Run the server
```bash
# Development mode (auto-restarts when you save files)
npm run dev

# OR production mode
npm start
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:5000
```

---

## API Endpoints

### Auth
| Method | URL | Body | Description |
|---|---|---|---|
| POST | `/api/auth/register` | `{ name, email, password }` | Create account |
| POST | `/api/auth/login` | `{ email, password }` | Login → returns token |
| GET | `/api/auth/me` | — | Get current user |

### Tasks (all require `Authorization: Bearer <token>` header)
| Method | URL | Description |
|---|---|---|
| GET | `/api/tasks` | Get all your tasks |
| GET | `/api/tasks?status=todo` | Filter by status |
| GET | `/api/tasks?priority=high` | Filter by priority |
| GET | `/api/tasks?search=login` | Search by keyword |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| PATCH | `/api/tasks/:id/status` | Quick status change |
| DELETE | `/api/tasks/:id` | Delete a task |

---

## Real-time events (Socket.io)

The server emits these events to ALL connected clients:

| Event | When |
|---|---|
| `task:created` | A new task is added |
| `task:updated` | A task is edited or status changed |
| `task:deleted` | A task is removed |

In your frontend, listen like this:
```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

socket.on('task:created', (newTask) => {
  // Add newTask to your task list in state
});

socket.on('task:updated', (updatedTask) => {
  // Replace the matching task in your state
});

socket.on('task:deleted', ({ _id }) => {
  // Remove the task with this _id from your state
});
```

---

## Testing with a tool like Postman or Thunder Client

1. Register: `POST http://localhost:5000/api/auth/register`
   ```json
   { "name": "Alex", "email": "alex@test.com", "password": "123456" }
   ```
2. Copy the `token` from the response
3. For task requests, add header: `Authorization: Bearer <your_token>`
