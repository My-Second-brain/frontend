# CLAUDE.md — SecondMind Frontend

> This file is the single source of truth for Claude Code when working on the SecondMind frontend.
> Read this fully before writing any code.

---

## Project Overview

**SecondMind** is an AI-powered personal operating system — a second brain that captures everything, understands context, and helps the user retrieve and act on information intelligently.

**Tagline:** *Your AI-powered personal operating system.*

This repo contains **both frontend and backend repo**. The backend (FastAPI + PostgreSQL) is a separate service. All AI logic lives server-side. The frontend communicates exclusively via REST APIs.

---

## Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Framework    | React 18 (Vite)                     |
| Styling      | Tailwind CSS v3                     |
| Routing      | React Router v6                     |
| State        | Zustand                             |
| Data Fetching| TanStack Query (React Query v5)     |
| Forms        | React Hook Form + Zod               |
| Icons        | Lucide React                        |
| Animations   | Framer Motion                       |
| HTTP Client  | Axios (with interceptors for JWT)   |
| PWA          | vite-plugin-pwa                     |

> Do NOT introduce any library not listed here without explicit instruction.
> Do NOT use class components. Use functional components with hooks only.

---

## Folder Structure

```
src/
├── api/               # Axios instances + per-module API calls
│   ├── client.ts      # Axios base client with interceptors
│   ├── auth.ts
│   ├── notes.ts
│   ├── search.ts
│   └── chat.ts
│
├── assets/            # Static images, fonts, icons
│
├── components/
│   ├── ui/            # Primitive reusable components (Button, Input, Modal, Badge, Skeleton, etc.)
│   ├── layout/        # Shell, BottomNav, Sidebar, PageWrapper
│   └── shared/        # Domain-agnostic composites (NoteCard, EmptyState, LoadingSpinner, etc.)
│
├── features/          # One folder per app feature (self-contained)
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/
│   ├── home/
│   ├── capture/
│   ├── search/
│   ├── chat/
│   └── profile/
│
├── hooks/             # Shared custom hooks (useDebounce, useLocalStorage, useMediaQuery, etc.)
│
├── lib/               # Pure utility functions (formatDate, truncate, cn helper, etc.)
│
├── stores/            # Zustand global stores
│   ├── authStore.ts   # user, token, isAuthenticated
│   └── uiStore.ts     # sidebar open, theme, active modal
│
├── router/
│   └── index.tsx      # All route definitions + guards
│
├── styles/
│   └── index.css      # Tailwind directives + global CSS vars
│
├── types/             # TypeScript interfaces and enums
│   ├── note.ts
│   ├── user.ts
│   └── chat.ts
│
└── main.tsx
```

> Always place new code in the correct feature folder.
> Never put feature-specific code in `components/ui/`.
> Never put API calls directly inside components — put them in `api/` and consume via hooks.

---

## Design System

### Color Palette (CSS Variables — defined in `styles/index.css`)

```css
:root {
  --bg-primary:     #0A0A0F;   /* Near-black canvas */
  --bg-surface:     #111118;   /* Card/panel background */
  --bg-elevated:    #1A1A25;   /* Elevated surface (modals, dropdowns) */
  --border:         #2A2A3A;   /* Subtle borders */

  --text-primary:   #F0F0FA;   /* Main readable text */
  --text-secondary: #8888A8;   /* Muted/helper text */
  --text-disabled:  #44445A;   /* Disabled states */

  --accent:         #7B61FF;   /* Primary brand violet */
  --accent-glow:    rgba(123, 97, 255, 0.25);
  --accent-hover:   #6B51EF;

  --success:        #22D37A;
  --warning:        #F5A623;
  --error:          #FF5757;

  --radius-sm:      6px;
  --radius-md:      12px;
  --radius-lg:      20px;
  --radius-xl:      28px;
}
```

### Typography

- **Display / Headings:** `Syne` (Google Fonts) — geometric, futuristic, strong
- **Body / UI:** `DM Sans` (Google Fonts) — clean, highly readable
- **Mono / Code:** `JetBrains Mono` — for any code or technical content

Configure in `tailwind.config.js` under `fontFamily`.

### Spacing & Sizing

Follow Tailwind defaults. Stick to the spacing scale. No arbitrary values unless absolutely necessary (use `[]` syntax sparingly).

---

## Navigation Architecture

### Mobile (primary target)

Bottom navigation bar — always visible, fixed at bottom.

```
[ Home ]  [ Capture ]  [ Search ]  [ Chat ]  [ Profile ]
```

### Desktop

Collapsible left sidebar with the same five sections.

### Route Map

| Route            | Feature      | Guard         |
|------------------|--------------|---------------|
| `/`              | Redirect     | —             |
| `/login`         | Auth         | Public only   |
| `/signup`        | Auth         | Public only   |
| `/home`          | Home         | Auth required |
| `/capture`       | Capture      | Auth required |
| `/search`        | Search       | Auth required |
| `/chat`          | Chat         | Auth required |
| `/profile`       | Profile      | Auth required |
| `/notes/:id`     | Note detail  | Auth required |

---

## Screens — Detailed Spec

### 1. `/home` — Home Screen

**Purpose:** Daily dashboard. Quick overview of what matters right now.

**Sections:**
- Greeting header with user name + time-of-day
- "Recent Notes" horizontal scroll strip (last 5 notes as cards)
- "AI Insights" card — auto-generated daily summary from backend
- "Pending Tasks" list — extracted by AI from notes
- "Today's Capture" count chip

**Data dependencies:**
- `GET /notes?limit=5&sort=recent`
- `GET /ai/daily-summary`
- `GET /tasks?status=pending`

**UX notes:**
- Skeleton loaders for all async sections
- Pull-to-refresh on mobile
- Empty states for each section

---

### 2. `/capture` — Capture Screen *(most important)*

**Purpose:** Frictionless, one-tap note creation. This screen determines product success.

**Capture modes (tabs or toggle):**
| Mode   | Input Type               |
|--------|--------------------------|
| Text   | Textarea (auto-expanding)|
| Voice  | MediaRecorder API        |
| Image  | File input / camera      |
| PDF    | File input               |
| Link   | URL input + auto-preview |

**Behavior:**
- Default opens to Text mode
- Title is optional — AI generates it on save if blank
- Tags are optional — AI suggests after save
- Submit triggers optimistic UI update, then background AI processing
- Success shows toast + clears form
- Voice recording: show waveform animation while recording

**Data dependencies:**
- `POST /notes` (multipart/form-data for files)
- `POST /notes/:id/process` (AI pipeline, called after save)

---

### 3. `/search` — Search Screen

**Purpose:** Semantic, context-aware search across all notes.

**Behavior:**
- Search input with debounce (300ms)
- Toggle: Semantic Search / Keyword Search
- Results show: title, snippet, tags, date, similarity score chip
- Empty state with example queries
- Recent searches (localStorage)
- Filter by: tags, date range, source type

**Data dependencies:**
- `GET /search?q=<query>&mode=semantic|keyword`

---

### 4. `/chat` — AI Chat Screen

**Purpose:** Conversational interface to the user's entire knowledge base.

**Behavior:**
- Chat UI (user bubble right, AI bubble left)
- AI responses may include cited notes (clickable source chips)
- "New conversation" button
- Conversation history list in sidebar/drawer
- Streaming response support (SSE or chunked)
- Suggested prompts on empty state:
  - "What did I note about X last week?"
  - "Summarize today's learning."
  - "List all tasks from my notes."

**Data dependencies:**
- `POST /chat/messages` (with streaming)
- `GET /chat/conversations`

---

### 5. `/profile` — Profile Screen

**Purpose:** Account, preferences, and app stats.

**Sections:**
- User avatar + name + email
- App stats: total notes, total tasks, searches run
- Preferences: theme toggle (dark/light), default capture mode
- Logout button
- Danger zone: delete account

**Data dependencies:**
- `GET /users/me`
- `GET /users/me/stats`
- `PATCH /users/me`

---

### 6. `/notes/:id` — Note Detail Screen

**Purpose:** Full view of a single note with AI metadata.

**Sections:**
- Note content (markdown rendered)
- AI-generated summary card
- Extracted tags + topics
- Extracted tasks list
- Related notes (semantic neighbors)
- Edit / Delete actions

---

## API Contract

All API calls go through `src/api/client.ts`.

### Base client setup

```ts
// src/api/client.ts
import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT from authStore
client.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally → redirect to /login
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);
```

### Environment Variables

```
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

All env vars must be prefixed with `VITE_`.

---

## State Management

### Auth Store (`src/stores/authStore.ts`)

```ts
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}
```

- Token persisted to `localStorage`
- Rehydrated on app load

### UI Store (`src/stores/uiStore.ts`)

```ts
interface UIState {
  isSidebarOpen: boolean;
  activeModal: string | null;
  toggleSidebar: () => void;
  openModal: (name: string) => void;
  closeModal: () => void;
}
```

---

## Component Conventions

### Naming
- Components: `PascalCase` → `NoteCard.tsx`
- Hooks: `camelCase` prefixed with `use` → `useNotes.ts`
- Utilities: `camelCase` → `formatDate.ts`

### Component structure (order within file)
1. Imports
2. Types / interfaces
3. Component function
4. Sub-components (if small and tightly coupled)
5. Default export

### Avoid
- Prop drilling more than 2 levels deep — lift to store or context
- Inline styles — use Tailwind classes
- Direct `fetch()` calls in components — use API modules + React Query hooks
- Any `any` type in TypeScript

---

## `cn` Utility

Use `clsx` + `tailwind-merge` for conditional class merging:

```ts
// src/lib/cn.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

Always use `cn()` when merging Tailwind classes conditionally.

---

## Mock API (Development)

When the backend is not available, use **MSW (Mock Service Worker)**.

- Mocks live in `src/mocks/handlers.ts`
- Enabled via `VITE_USE_MOCK=true`
- Mirror real API shape exactly — never return fake shapes

---

## PWA Configuration

- App is installable on Android/iOS
- Offline: show cached notes, queue new captures to sync on reconnect
- App name: `SecondMind`
- Theme color: `#0A0A0F`
- Icons: generate from a single 512×512 SVG logo

---

## Coding Rules

1. **TypeScript everywhere.** No `.js` files except config files.
2. **No inline `style={{}}`.** Use Tailwind or CSS variables.
3. **Every async operation needs loading + error state.**
4. **Optimistic updates** for note creation and deletion.
5. **Accessibility first:** every interactive element needs proper `aria-` attributes. Inputs need labels. Modals need focus trapping.
6. **Mobile first:** design for 390px width, then scale up.
7. **No magic numbers.** Extract to named constants.
8. **Skeleton loaders** instead of spinners for content areas.
9. **Toast notifications** (use a lightweight lib like `react-hot-toast`) for success/error feedback.
10. **Never commit secrets.** All keys go in `.env.local` which is `.gitignored`.

---

## Animation Guidelines (Framer Motion)

- Page transitions: fade + slight upward slide (y: 10 → 0, opacity: 0 → 1, duration: 0.2s)
- Cards enter: staggered fade-in (staggerChildren: 0.05s)
- Bottom nav icon tap: subtle scale pulse (scale: 0.9 → 1)
- Capture button: breathing glow animation on idle
- AI response streaming: text appears word-by-word
- Keep all animations under 300ms. No bouncy/springy effects — keep it refined.

---

## What NOT to Do

- ❌ Do not build a backend in this repo
- ❌ Do not use Redux, Context API for global state — use Zustand
- ❌ Do not use CSS Modules or styled-components — use Tailwind only
- ❌ Do not use `react-scripts` (CRA) — this is a Vite project
- ❌ Do not use `useEffect` to fetch data — use React Query
- ❌ Do not use LangChain or any AI SDK — AI is handled by the backend
- ❌ Do not hardcode any user data or API responses in components
- ❌ Do not use `alert()`, `confirm()`, or `prompt()` — use modal components
- ❌ Do not create god components — split at 200 lines max

---

## Git Conventions

```
feat: add voice capture mode
fix: resolve note card overflow on mobile
chore: update tailwind config fonts
refactor: extract NoteCard into shared components
```

Branch naming: `feature/<name>`, `fix/<name>`, `chore/<name>`

---

## Getting Started

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Lint
npm run lint
```