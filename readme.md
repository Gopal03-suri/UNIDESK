<div align="center">

# 🎓 UniDesk

### **Skip the Queue. Solve It Online.**

*An AI-powered, real-time university helpdesk, SLA escalation engine, campus appointment scheduler, and student democracy platform.*

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_4-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![Anthropic Claude](https://img.shields.io/badge/AI-Claude_Chatbot-D97757?style=for-the-badge&logo=anthropic&logoColor=white)

</div>

---

## ✨ Overview

Campus support shouldn't mean standing in long office lines or wondering if anyone read your email. **UniDesk** brings **Students**, **Department Staff**, **Heads of Department (HODs)**, and **University Administrators** into one real-time, role-based workspace.

- ⚡ **Smart Ticket Routing & Live SLA Timers** — Tickets auto-number (`UD-YYYY-00001`), assign category-based SLA deadlines (`dueAt`), support anonymous submission, and allow up to 3 file attachments (PDF, JPG, PNG; max 5 MB each).
- 🚨 **Automated SLA Escalation Engine** — `node-cron` jobs check every 15 minutes for breached SLAs, mark overdue tickets as `escalated`, and alert the department HOD in real time over Socket.IO.
- 🤖 **Tool-Calling AI Campus Assistant** — Powered by the Anthropic SDK (`@anthropic-ai/sdk`), the student chatbot searches university FAQs, inspects your live tickets, tracks specific ticket numbers, and prepares validated ticket drafts. It also powers automatic category/priority suggestions on the new-ticket form.
- 🗳️ **UniVoice (Campus Proposals & Live Polls)** — Students propose campus improvements, HODs moderate and open timed polls, and live vote counts stream over Socket.IO with duplicate-vote protection via `VoteReceipt`.
- 📅 **Campus Visit Appointments** — Staff schedule room & time-slot visits when an issue requires an in-person check, complete with student updates and check-in tracking.
- 📊 **Drag-and-Drop Kanban, Analytics & CSV Exports** — Staff manage queues on a `@dnd-kit/core` Kanban board, while HODs and Admins monitor Recharts analytics, inspect audit logs, and export ticket CSV reports.

---

## 🧩 Role-Based Workspaces & Client Routes

Defined in `client/src/app/router.jsx` and guarded by `ProtectedRoute`:

| Role | Routes | Capabilities |
| :--- | :--- | :--- |
| **Public / Shared** | `/`, `/auth`, `/profile`, `/change-password` | Landing page, registration/login (Email OTP, Phone OTP, password), profile management, and forced/voluntary password updates. |
| 🎒 **Student** (`student`) | `/student/dashboard`, `/student/tickets`, `/student/tickets/new`, `/student/tickets/:id` | Raise tickets (with attachments or anonymous mode), track SLA countdowns, comment, rate & close resolved tickets, reopen tickets, manage appointments, chat with the AI Assistant, and submit/vote on **UniVoice** proposals on the dashboard. |
| 🛠️ **Staff** (`staff`, `hod`) | `/staff/dashboard`, `/staff/tickets`, `/staff/kanban`, `/staff/tickets/:id`, `/staff/appointments` | Work department queues in list or **Kanban** view, accept/update/transfer tickets, reply with saved canned responses, add internal notes, request documents, and manage/check-in student appointments. |
| 🧭 **HOD** (`hod`) | `/hod/dashboard`, `/hod/team`, `/hod/escalations`, `/hod/reports` *(plus `/staff/*`)* | Monitor team workload charts, resolve SLA escalations, get smart assignee suggestions, reassign or nudge staff, configure category SLAs/office hours, export department CSVs, and moderate **UniVoice** proposals & polls. |
| 🛡️ **Admin** (`admin`) | `/admin/dashboard`, `/admin/departments`, `/admin/users`, `/admin/tickets`, `/admin/tickets/:id` *(read-only)*, `/admin/faqs`, `/admin/announcements`, `/admin/reports` | Oversee platform-wide analytics, manage academic & helpdesk departments, create/toggle/reset users, reassign any ticket, publish FAQs & announcements, inspect audit logs, monitor **UniVoice**, and export CSV reports. |

---

## 🔥 Architecture & Core Workflows

### 1. Ticket Lifecycle & Automated Cron Jobs
Tickets progress through:
`Open` → `Assigned` → `In Progress` → `Waiting for Student` / `Visit Required` → `Resolved` → `Closed`

Every transition records an entry in the ticket's `timeline`. Three `node-cron` jobs run in `server/src/server.js`:
- **Every 15 minutes (`*/15 * * * *`)**: Finds non-resolved/non-closed tickets past `dueAt`, sets `escalated = true`, logs to the timeline, and notifies the active department HOD.
- **Daily at 9:00 AM (`0 9 * * *`)**: Sends each active HOD a summary notification with their department's overdue and escalated ticket counts.
- **Every hour (`0 * * * *`)**: Automatically transitions expired `VotingOpen` UniVoice proposals to `VotingClosed` and notifies the department HOD.

### 2. Tool-Calling AI Chatbot (`server/src/modules/chatbot`)
Available to authenticated students (`/api/chatbot/message`, rate-limited to **20 requests per 10 minutes per user**, retaining the last **6** conversation messages and running up to **3** tool-use rounds) with four live database tools:
- `searchFaqs` — MongoDB full-text search across university FAQs.
- `getMyTickets` — Retrieves the signed-in student's 5 most recent tickets and assignees.
- `trackTicket` — Looks up a specific ticket number (e.g. `UD-2026-00001`) owned by the student.
- `draftTicket` — Validates department/category pairs against MongoDB and builds a structured ticket draft for one-click submission.

Also exposes `POST /api/chatbot/suggest-category` to recommend a department, category, and priority from a ticket's title and description.

### 3. UniVoice Democracy Workflow (`server/src/modules/proposals`)
`Submitted` → HOD Review (`NeedInfo` / `Approved` / `Rejected`) → `VotingOpen` (real-time room `poll:<proposalId>`) → `VotingClosed` → Final HOD Decision (`Accepted` / `Declined` / `Implemented`), backed by `VoteReceipt` to enforce one vote per student per poll.

### 4. Security, Verification & Rate Limiting
- **Authentication**: 7-day JWTs (`jsonwebtoken`) + `bcrypt` password hashing.
- **Dual Verification**:
  - **Email OTP**: 6-digit code sent via Nodemailer SMTP; expires in **10 minutes** with a maximum of **5** verification attempts.
  - **Phone OTP**: Verified via Firebase Authentication on the client and `firebase-admin` on the server.
- **Hardening**: `helmet` security headers, CORS restricted to `CLIENT_URL` with credentials, and `express-rate-limit` on `/api/auth/phone/verify`, `/api/auth/email/send-otp`, and `/api/auth/email/verify-otp` (**10 requests per 15 minutes**).

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router 7, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, `@dnd-kit/core`, React Hook Form, Sonner, Axios, Socket.IO Client 4, Firebase 11 |
| **Backend** | Node.js (ESM), Express 4, MongoDB & Mongoose 8, Socket.IO 4, Zod 3, Multer, `node-cron`, `jsonwebtoken`, `bcrypt`, `helmet`, `cors`, `express-rate-limit` |
| **Integrations** | Anthropic SDK (`@anthropic-ai/sdk`), Firebase Admin SDK (`firebase-admin`), Nodemailer (SMTP) |

---

## 📁 Project Structure

```text
unidesk/
├── client/                         # React 19 + Vite 6 frontend
│   ├── public/images/              # Landing & campus illustrations (.webp)
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── app/                    # Router (router.jsx) & ProtectedRoute guard
│       ├── components/
│       │   ├── layout/             # AuthLayout, DashboardLayout, Navbar
│       │   └── ui/                 # Badge, Button, Card, Countdown, Input, Modal, OtpInput, ProgramDepartmentSelect, Skeleton
│       ├── config/                 # Client env loader & Firebase client SDK init
│       ├── features/               # landing, auth, student, staff, hod, admin, tickets, chatbot, proposals, notifications
│       ├── lib/                    # Axios instance & Socket.IO connector (connectSocket)
│       ├── index.css
│       └── main.jsx
└── server/                         # Express 4 + Mongoose 8 + Socket.IO 4 backend
    ├── scripts/                    # Standalone CLI seeders (seedAdmin.js, seedDepartments.js)
    ├── uploads/                    # Local Multer storage for ticket attachments (gitignored)
    ├── package.json
    └── src/
        ├── config/                 # db.js, env.js (Zod), firebaseAdmin.js, mailer.js
        ├── middlewares/            # authenticate/authorize & global errorHandler
        ├── modules/                # admin, announcements, appointments, auditLogs, auth, cannedReplies,
        │                           # chatbot, comments, departments, faqs, hod, notifications, proposals,
        │                           # staff, tickets, users
        ├── app.js                  # Express middleware & /api route mounting
        ├── server.js               # HTTP server, Socket.IO JWT auth & cron jobs
        ├── seed.js                 # Full demo dataset seeder
        └── seedDemoStudent.js      # Create or remove just the demo student account
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+ recommended, supports ESM and `node --watch`) & **npm**
- **MongoDB** (local instance or MongoDB Atlas connection string)
- **Firebase Project** (for client/admin phone OTP authentication) — [Firebase Console](https://console.firebase.google.com/)
- **SMTP Credentials** (e.g., Gmail App Password for email OTPs and temporary staff passwords) — [Google App Passwords](https://myaccount.google.com/apppasswords)
- **Anthropic API Key** (for the AI Chatbot and category suggestions)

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
> [!IMPORTANT]
> `server/src/config/env.js` validates all 11 core variables (`PORT` through `SMTP_PASS`) with Zod (`min(1)`). The server will fail to start if any of them are missing or empty.
> If you want to run locally before configuring Firebase or SMTP, set those unused values to `PASTE_HERE` — the server will log a warning at startup instead of crashing (though `JWT_SECRET` must be a real secret before signing tokens, and phone/email OTP endpoints will return a configuration error until configured).

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/unidesk
JWT_SECRET=your_super_secret_jwt_key

# Firebase Admin (Phone Auth verification)
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# SMTP (Email OTP & temporary password emails)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-google-app-password

# AI Chatbot (Anthropic Claude — optional at boot; defaults shown below)
ANTHROPIC_API_KEY=PASTE_YOUR_API_KEY_HERE
CHATBOT_MODEL=claude-haiku-5-5

# Optional: required only when running `npm run seed:admin` (`ADMIN_NAME` defaults to "University Admin")
ADMIN_EMAIL=admin@unidesk.edu
ADMIN_PASSWORD=ChangeMe@123
ADMIN_NAME=University Admin
```

#### Frontend (`client/.env`)
> `VITE_API_URL` falls back to `http://localhost:5000/api` when omitted or set to `PASTE_HERE`.

```env
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=your-web-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-firebase-project-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
```

### 3. Seed the Database

Run from the `server/` directory (on Windows PowerShell, use `npm.cmd` if script execution policy restricts `npm.ps1`):

```bash
cd server

# Seed 4 helpdesk departments, 4 staff, 4 HODs, 1 demo student & 10 sample tickets (UD-YYYY-S0001..S0010)
npm run seed

# Seed the University Admin account (reads ADMIN_EMAIL, ADMIN_PASSWORD, optional ADMIN_NAME from server/.env)
npm run seed:admin

# Optional: Seed academic program departments (BTech, MTech, Diploma, MCA, BCA, BBA, MBA) for student registration
npm run seed:departments

# Optional: Create or delete only the demo student account
node src/seedDemoStudent.js
node src/seedDemoStudent.js --delete
```

### 4. Run Locally

Open two terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd client
npm run dev
```

### 5. Production Build

```bash
# Build frontend static bundle (client/dist)
cd client
npm run build
npm run preview   # Preview built bundle locally

# Start backend without file watcher
cd ../server
npm start
```

---

## 🧪 Demo Accounts (After `npm run seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@unidesk.edu` | `Student@123` |
| **Academics Staff / HOD** | `staff.academics@unidesk.edu` / `hod.academics@unidesk.edu` | `Staff@123` |
| **Hostel Staff / HOD** | `staff.hostel@unidesk.edu` / `hod.hostel@unidesk.edu` | `Staff@123` |
| **IT Staff / HOD** | `staff.it@unidesk.edu` / `hod.it@unidesk.edu` | `Staff@123` |
| **Finance Staff / HOD** | `staff.finance@unidesk.edu` / `hod.finance@unidesk.edu` | `Staff@123` |
| **Admin** | Value of `ADMIN_EMAIL` (after `npm run seed:admin`) | Value of `ADMIN_PASSWORD` |

---

## 📡 API & Real-Time Overview

All REST routes are mounted under `/api` in `server/src/app.js` (uploaded ticket files are served at `/uploads`):

- `/api/auth` — Student registration, password login, Firebase phone login, email OTP send/verify, current user (`/me`), and password change
- `/api/users` — Authenticated user profile (`GET/PATCH /me`, `PATCH /me/password`)
- `/api/departments` — Public department & category listing (`GET /`)
- `/api/tickets` — Create ticket (with up to 3 attachments), list student tickets (`/my`), ticket detail, feedback, reopen, and nested `/:id/comments`
- `/api/student/summary` — Student dashboard metrics, action-needed tickets, recent tickets & upcoming appointment
- `/api/staff` — Staff/HOD queue, accept/status/transfer, internal notes, document requests, appointments & check-in
- `/api/hod` — Department summary, staff roster, escalated tickets, smart assignee suggestions, reassignment, nudges, SLA settings & CSV export
- `/api/admin` — University summary, department & user CRUD, password resets, all tickets & reassignment, CSV export, plus `/faqs`, `/announcements`, and `/audit-logs`
- `/api/chatbot` — Student AI assistant (`/message`) & auto-categorization (`/suggest-category`)
- `/api/proposals` & `/api/polls` — UniVoice proposal submission, HOD review/voting/decisions, active polls, voting & live results
- `/api/appointments`, `/api/notifications`, `/api/canned-replies`, `/api/faqs`, `/api/announcements`

**Socket.IO (`server/src/server.js`)**:
- Authenticates connections via `socket.handshake.auth.token` (JWT) and joins each client to its user room (`<userId>`).
- Supports `poll:join` and `poll:leave` events for live UniVoice voting rooms (`poll:<proposalId>`), alongside real-time `ticket-updated` and notification events.
