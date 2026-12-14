<div align="center">

# 🎓 UniDesk

### **Skip the Queue. Solve It Online.**

*An AI-powered, real-time university helpdesk, SLA escalation engine, appointment scheduler, and campus democracy platform.*

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![Anthropic Claude](https://img.shields.io/badge/AI-Claude_Chatbot-D97757?style=for-the-badge&logo=anthropic&logoColor=white)

</div>

---

## ✨ Why UniDesk?

Campus support shouldn't mean standing in long office lines or wondering if anyone read your email. **UniDesk** brings students, department staff, Heads of Department (HODs), and university administrators into one fast, transparent, role-based workspace.

- ⚡ **Smart Ticket Routing & Live SLA Timers** — Issues route straight to the right department and category owner with automatic SLA countdowns.
- 🚨 **Zero-Drop Escalation Engine** — Automated cron jobs check every 15 minutes for breached SLAs, escalate overdue tickets to the HOD, and send real-time Socket.IO alerts.
- 🤖 **AI Campus Assistant** — Built with the Anthropic SDK (`tool_use`), the chatbot searches university FAQs, checks your live ticket status, and drafts validated tickets ready to submit.
- 🗳️ **UniVoice (Campus Proposals & Live Polls)** — Students propose campus improvements, HODs open timed polls, and everyone watches live vote counts stream in over Socket.IO.
- 📅 **Campus Visit Appointments** — When an issue needs an in-person check, staff schedule room & time-slot visits with an interactive check-in flow.
- 📊 **Drag-and-Drop Kanban & Analytics** — Staff triage queues on a `@dnd-kit` Kanban board while HODs and Admins monitor workload charts and export CSV reports.

---

## 🧩 Role-Based Workspaces

| Role | Route Prefix | What They Can Do |
| :--- | :--- | :--- |
| 🎒 **Student** | `/student/*` | Raise tickets (with up to 3 PDF/JPG/PNG attachments or anonymous mode), track SLA countdowns, rate resolutions, reopen tickets, chat with the AI Assistant, and submit/vote on **UniVoice** proposals. |
| 🛠️ **Staff** | `/staff/*` | Work department queues in list or **Kanban** view, reply with canned responses, add internal notes, request documents, transfer tickets, and manage student desk appointments. |
| 🧭 **HOD** | `/hod/*` | Monitor team workload charts, resolve SLA escalations, get smart assignee suggestions, nudge staff, configure category SLAs, export department CSVs, and moderate **UniVoice** proposals & polls. |
| 🛡️ **Admin** | `/admin/*` | Oversee university-wide analytics, manage departments & users, reassign any ticket, publish FAQs & announcements, inspect audit logs, and export platform CSV reports. |

---

## 🔥 Standout Features Under the Hood

### 1. Full Ticket Lifecycle & Automated Cron Jobs
Tickets move through `Open` → `Assigned` → `In Progress` → `Waiting for Student` / `Visit Required` → `Resolved` → `Closed`, recording every action in an auditable timeline. Three scheduled `node-cron` jobs keep the system proactive:
- **Every 15 minutes (`*/15 * * * *`)**: Flags SLA-breached tickets as `escalated` and notifies the department HOD in real time.
- **Daily at 9:00 AM (`0 9 * * *`)**: Sends each active HOD a morning digest of overdue and escalated department tickets.
- **Every hour (`0 * * * *`)**: Closes expired `VotingOpen` UniVoice polls automatically and notifies the department HOD.

### 2. Tool-Calling AI Chatbot
The built-in assistant (`server/src/modules/chatbot`) connects to Claude with four live database tools:
- `searchFaqs` — Full-text search across university FAQs.
- `getMyTickets` — Fetches the signed-in student's latest 5 tickets and assignees.
- `trackTicket` — Looks up a specific ticket (e.g., `UD-2026-00001`) with live status and due time.
- `draftTicket` — Validates department/category pairs and builds a structured draft for instant confirmation.

### 3. UniVoice Democracy Workflow
`Submitted` → HOD Review (`NeedInfo` / `Approved` / `Rejected`) → `VotingOpen` (live WebSocket room `poll:<proposalId>`) → `VotingClosed` → Final HOD Decision (`Accepted` / `Declined` / `Implemented`), backed by vote receipts to prevent duplicate voting.

### 4. Security & Verification
- **Dual Verification**: Email OTP via Nodemailer (SMTP) + Phone OTP via Firebase Authentication & Firebase Admin SDK.
- **Hardened API**: JWT authentication, `bcrypt` password hashing, `helmet` security headers, CORS protection, and rate-limited OTP endpoints (`express-rate-limit`).

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router 7, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, `@dnd-kit/core`, React Hook Form, Sonner, Axios, Socket.IO Client, Firebase |
| **Backend** | Node.js (ESM), Express 4, MongoDB & Mongoose 8, Socket.IO 4, Zod, Multer, `node-cron`, JWT, `bcrypt`, `helmet`, `express-rate-limit` |
| **Integrations** | Anthropic SDK (`@anthropic-ai/sdk`), Firebase Admin SDK, Nodemailer (SMTP) |

---

## 📁 Project Structure

```text
unidesk/
├── client/                     # React + Vite frontend
│   ├── public/images/          # Landing & campus illustrations
│   └── src/
│       ├── app/                # Router & role-protected route guards
│       ├── components/         # Shared layouts (Navbar, DashboardLayout) & UI primitives
│       ├── config/             # Client env & Firebase initialization
│       ├── features/           # Feature modules: landing, auth, student, staff, hod, admin, tickets, chatbot, proposals, notifications
│       └── lib/                # Axios instance & Socket.IO connector
└── server/                     # Express + Mongoose + Socket.IO backend
    ├── scripts/                # Standalone seeders (seedAdmin.js, seedDepartments.js)
    ├── uploads/                # Uploaded ticket attachments (PDF, JPG, PNG)
    └── src/
        ├── config/             # DB, env validation (Zod), Firebase Admin, Nodemailer
        ├── middlewares/        # JWT authenticate/authorize & global error handler
        ├── modules/            # Domain modules (auth, users, departments, tickets, comments, appointments, staff, hod, admin, chatbot, proposals, faqs, announcements, cannedReplies, notifications, auditLogs)
        ├── app.js              # Express app & /api route mounting
        ├── server.js           # HTTP server, Socket.IO auth & cron schedulers
        ├── seed.js             # Full demo dataset seeder
        └── seedDemoStudent.js  # Create/delete demo student helper
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+ recommended) & **npm**
- **MongoDB** (local instance or MongoDB Atlas URI)
- **Firebase Project** (for phone authentication) — [Firebase Console](https://console.firebase.google.com/)
- **Gmail App Password / SMTP Credentials** (for email OTP verification) — [Google Account](https://myaccount.google.com/) · [Google App Passwords](https://myaccount.google.com/apppasswords)
- **Anthropic API Key** (required for the AI Chatbot; server runs with a warning if left as placeholder)

### 1. Install Dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Environment Variables

#### Backend (`server/.env`)
```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/unidesk
JWT_SECRET=your_super_secret_jwt_key

# Firebase Admin (Phone Auth verification)
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# SMTP (Email OTP verification)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-google-app-password

# AI Chatbot (Anthropic Claude)
ANTHROPIC_API_KEY=PASTE_YOUR_API_KEY_HERE
CHATBOT_MODEL=claude-haiku-5-5

# Optional: required only when running `npm run seed:admin`
ADMIN_EMAIL=admin@unidesk.edu
ADMIN_PASSWORD=ChangeMe@123
ADMIN_NAME=University Admin
```

#### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=your-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
```

### 3. Seed the Database

Run these commands from the `server/` directory (on Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm`):

```bash
cd server

# Seed 4 helpdesk departments, 4 staff, 4 HODs, 1 demo student & 10 sample tickets
npm run seed          # PowerShell: npm.cmd run seed

# Seed the University Admin account (requires ADMIN_EMAIL & ADMIN_PASSWORD in server/.env)
npm run seed:admin    # PowerShell: npm.cmd run seed:admin

# Optional: Seed academic program departments (BTech, MTech, Diploma, MCA, BCA, BBA, MBA)
npm run seed:departments

# Optional: Create or remove just the demo student account
node src/seedDemoStudent.js
node src/seedDemoStudent.js --delete
```

### 4. Run Locally

Open two terminals:

```bash
# Terminal 1 — Start Backend (default: http://localhost:5000)
cd server
npm run dev           # PowerShell: npm.cmd run dev

# Terminal 2 — Start Frontend (default: http://localhost:5173)
cd client
npm run dev
```

---

## 🧪 Demo Accounts (After Running `npm run seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@unidesk.edu` | `Student@123` |
| **Academics Staff / HOD** | `staff.academics@unidesk.edu` / `hod.academics@unidesk.edu` | `Staff@123` |
| **Hostel Staff / HOD** | `staff.hostel@unidesk.edu` / `hod.hostel@unidesk.edu` | `Staff@123` |
| **IT Staff / HOD** | `staff.it@unidesk.edu` / `hod.it@unidesk.edu` | `Staff@123` |
| **Finance Staff / HOD** | `staff.finance@unidesk.edu` / `hod.finance@unidesk.edu` | `Staff@123` |
| **Admin** | Defined by `ADMIN_EMAIL` (after `npm run seed:admin`) | Defined by `ADMIN_PASSWORD` |

---

## 📡 API Surface Overview

All backend endpoints are mounted in `server/src/app.js`:

- `/api/auth` — Register, login, email OTP, Firebase phone verification, profile & password change
- `/api/tickets` — Create tickets (with attachments), list/view tickets, comments, feedback & reopen
- `/api/student/summary` — Student dashboard metrics
- `/api/staff` — Department queue, accept/update/transfer tickets, internal notes, document requests & appointments
- `/api/hod` — Team overview, escalations, smart assignee suggestions, reassignment, nudges, SLA settings & CSV export
- `/api/admin` — Platform analytics, users, departments, tickets, FAQs, announcements, audit logs & CSV export
- `/api/chatbot` — Claude-powered campus assistant
- `/api/proposals` & `/api/polls` — UniVoice proposals, HOD review & live student voting
- `/api/appointments`, `/api/notifications`, `/api/canned-replies`, `/api/departments`, `/api/users`, `/api/faqs`, `/api/announcements`
