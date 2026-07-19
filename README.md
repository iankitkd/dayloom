# DayLoom

A high-performance, modern task management and personal knowledge system built as a monorepo. It features a cross-platform mobile application, a NestJS REST API, and integrates Generative AI for note summarization, task prioritization, and vector-based semantic search.

---

## 🛠️ Tech Stack

DayLoom is designed as a modular monorepo using **pnpm workspaces** and **Turborepo** for build pipelines and cache execution.

### Frontend (Mobile App)
* **Framework**: React Native & Expo (managed workflow with Expo Router stack navigation).
* **Styling**: TailwindCSS via NativeWind (utility-first, responsive interface styling).
* **State & Caching**: TanStack Query & Axios (client wrapper, custom token refresh interceptors).
* **Keyboard Management**: React Native Keyboard Controller (preventing input occlusion).

### Backend (API Service)
* **Framework**: NestJS (TypeScript, Dependency Injection, Guards, DTO validation).
* **Database & ORM**: PostgreSQL & Prisma ORM.
* **Vector Search**: PostgreSQL `pgvector` extension for storing and querying embeddings.
* **Authentication**: JWT Auth (Access/Refresh token rotation, fingerprinting) & Google OAuth 2.0.
* **AI Provider**: Google Gemini API (Gemini Flash & Embeddings models).

---

## 🚀 Core Features

### 🔐 Authentication & Security
* **JWT Access/Refresh Tokens**: Secure stateful sessions with automated silent token refresh using custom Axios interceptors.
* **Google OAuth 2.0**: Direct sign-in using Google Authentication, resolving cross-platform identifier mapping.
* **Secure Client Storage**: Securely stores authentication tokens locally using Expo SecureStore.

### ✅ Task & Subtask Management
* **List & Kanban Layouts**: Seamless toggle between a details-first Task List and an interactive Kanban Board.
* **Kanban Column Transitions**: Move tasks easily between columns representing different completion states (To Do, In Progress, Done).
* **Granular Subtasks**: Nested task lists within each parent task, complete with real-time toggle states and deletion animations.
* **Zero-Lag Task Toggling**: Checking off tasks or changing completion states registers instantly (0ms delay) on the screen, while synchronization finishes silently in the background.
* **Categories & Tagging**: Organizes tasks with customizable colored Categories (e.g. Work, Personal) and multiple Tags.
* **Priority & Scheduling**: Set due dates and assign priority levels (Low, Medium, High, Urgent) to align with daily goals.
* **Recurring Tasks**: Supports recurring schedules (Daily, Weekly, Monthly) to automatically spawn follow-up tasks upon completion.

### 📝 Notes & Knowledge Base (Second Brain)
* **Block-Based Note Editor**: A flexible document editor supporting paragraphs, lists, and headers, serialized cleanly as JSON.
* **Instant Saves & Edits**: Document changes are saved instantly to the local state, bypassing network delay indicators to keep you in the flow.
* **Local Search**: Instantly filters and searches notes on the client.

### 🧠 Generative AI Integrations
* **Semantic Note Search**: Note contents are vectorized into 768-dimension embeddings using Gemini and stored using `pgvector` in Postgres. Users search their notes conceptually (semantic similarity) rather than matching keywords.
* **Ask Second Brain (RAG)**: Users query a chat assistant that retrieves matching note embeddings, injects the note contents as context, and generates an answer via Gemini.
* **AI Note Summarizer**: Automatically generates note summaries in the background upon note updates.
* **AI Task Prioritization**: Analyzes due dates, description, subtasks, and category to score task priority and generate a detailed justification.

### 📱 Premium User Experience (UX)
* **Occlusion-Free Keyboard Avoidance**: Input sheets and category/tag creation modals dynamically resize to shift above the virtual keyboard, keeping text input areas fully visible at all times.
* **Fluid Micro-Animations**: Interacting with buttons, checkmarks, and custom color pickers utilizes smooth opacity fades and micro-animations, eliminating layout stutter.
* **Background Data Synchronization**: Automatically updates lists and synchronizes states in the background without triggering full-screen loading spinners or page reloads.

---

## 📂 Monorepo Structure

```text
dayloom/
├── apps/
│   ├── api/             # NestJS API backend
│   └── mobile/          # Expo React Native application
├── packages/
│   └── db/              # Shared database schema, Prisma client, and migrations
├── package.json         # Monorepo configuration
├── pnpm-workspace.yaml  # Workspace directory maps
└── turbo.json           # Turborepo task pipeline configuration
```

---

## 🚀 Getting Started

### Prerequisites
* **Node.js**: `>=18`
* **Package Manager**: `pnpm`
* **Docker** (optional, for local Postgres with pgvector).

### 1. Installation
Clone the repository and install all workspace dependencies:
```bash
pnpm install
```

### 2. Environment Configuration
Create a `.env` file inside `apps/api/` and configure the database connection string and API keys:
```env
PORT=3000
DATABASE_URL="postgresql://username:password@localhost:5432/dayloom?sslmode=disable"
JWT_ACCESS_SECRET="your-secure-access-secret"
JWT_REFRESH_SECRET="your-secure-refresh-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GEMINI_API_KEY="your-google-gemini-key"
```

### 3. Database Migration
Run database migrations and generate the Prisma Client:
```bash
# Apply Prisma schema to PostgreSQL database
pnpm --filter db db:push

# Generate type-safe Prisma client
pnpm --filter db generate
```

### 4. Running Development Servers
Start both the mobile app and NestJS backend API simultaneously using Turborepo:
```bash
pnpm dev
```
* The API backend will boot on `http://localhost:3000`.
* The Expo developer server will boot. Press `a` for Android Emulator, `i` for iOS Simulator, or scan the QR code to run on a physical device via Expo Go.

---