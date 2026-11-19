# Vertex AI

> Describe your project in plain English. An AI agent builds the files. Edit, preview and run it, all in your browser.





---

## What is Vertex AI?

Vertex AI is a browser-based AI code platform, like a small Cursor. You log in with Google, create a project and tell the AI what you want, for example "create a modern login page". The AI agent then **creates, edits and deletes real project files** for you, and you can watch each step live.

## Features

- **AI agent that acts, not just chats:** a tool-calling agent with 6 file-system tools (view project tree, read file, create folder, create file, update file, delete file)
- **Live progress:** every AI action is streamed to the UI with Server-Sent Events, so each step can be reviewed and debugged
- **Code editor:** Monaco editor with tabs and save
- **Live preview:** project HTML, CSS and JS rendered in a sandboxed iframe
- **In-browser terminal:** a real shell using xterm.js, Socket.IO and node-pty
- **File explorer:** nested folders, create, rename and delete (soft delete)
- **Google login:** Firebase Authentication with Redis-backed sessions
- **Credits and payments:** usage-based credits, with Razorpay checkout and HMAC signature verification
- **Projects dashboard:** create, star and delete projects

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React (Vite), Tailwind CSS, Redux Toolkit, React Router, Axios, Monaco Editor, xterm.js, Framer Motion |
| Backend | Node.js, Express.js, REST APIs, Socket.IO |
| Database | MongoDB (Mongoose), Redis (sessions and caching) |
| AI | LangChain, LangGraph, DeepSeek via OpenRouter, Zod |
| Auth | Firebase Authentication, Firebase Admin SDK, HTTP-only session cookies |
| Payments | Razorpay |
| DevOps | Docker, Docker Compose |

## Architecture

The backend is **6 Dockerized microservices behind one API gateway**. The gateway validates the Redis session and passes the user identity to each service through an injected `x-user-id` header.

```mermaid
flowchart LR
    B[React Frontend] -->|HTTP, SSE, WebSocket| G[API Gateway :8000]
    G --> A[Auth :8001]
    G --> P[Project :8002]
    G --> F[File :8003]
    G --> AI[AI :8004]
    G --> T[Terminal :8005]
    G --> PAY[Payment :8006]
    G -. session check .-> R[(Redis)]
    A --> M[(MongoDB)]
    P --> M
    F --> M
    PAY --> M
    AI -->|file tools| F
    AI -->|deduct credits| A
    PAY -->|add credits| A
    T -->|fetch project tree| F
```

| Service | Port | Responsibility |
| --- | --- | --- |
| API Gateway | 8000 | Single entry point, session check, HTTP and WebSocket proxy |
| Auth | 8001 | Google login, sessions, credit balance |
| Project | 8002 | Project CRUD, starring, Redis caching |
| File | 8003 | Files and folders, tree building, soft delete |
| AI | 8004 | LangGraph coding agent, SSE streaming |
| Terminal | 8005 | Socket.IO and node-pty shell in a project workspace |
| Payment | 8006 | Razorpay orders, signature verification, credit top-up |

## How the AI agent works

```mermaid
flowchart LR
    S([Start]) --> AG[Agent: model decides]
    AG -->|tool call| TL[Tools: File Service]
    TL --> AG
    AG -->|no tool call| E([End])
```

1. The user's message and recent chat history go to the model, with a system prompt that sets the rules (inspect the project first, read before editing, avoid duplicates, write complete code).
2. The model either answers or asks for a tool.
3. A tool node runs the tool against the File Service and returns the result to the model.
4. The loop repeats until the model has no more tool calls.
5. Each step is streamed to the browser as an event (`tool_start`, `file_created`, `file_updated`, and so on).

## Engineering highlights

- **Atomic credit deduction:** MongoDB `findOneAndUpdate` with `$inc`, so concurrent requests cannot spend the same credits
- **Payment verification:** Razorpay HMAC-SHA256 signature checked on the server, so forged payments are rejected
- **Session auth at the gateway:** Redis sessions with a 7-day expiry, HTTP-only cookies
- **Cache-aside caching:** project lists cached in Redis and invalidated on every change
- **Tree building in O(n):** a flat list of MongoDB documents converted into a nested folder tree with a Map
- **Soft delete** for files and folders

## Getting started

### Prerequisites

- Node.js 18 or later
- Docker and Docker Compose
- A MongoDB database (local or Atlas)
- A Firebase project (Google sign-in enabled)
- An OpenRouter API key
- A Razorpay account (test keys are fine)

### Setup

```bash
# 1. Clone
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# 2. Start Redis
docker compose up -d

# 3. Configure environment variables (see below), then install and run each service
cd gateway && npm install && npm start
# repeat for auth, project, file, ai, terminal, payment

# 4. Run the frontend
cd frontend && npm install && npm run dev
```

> Replace the commands above with your exact folder names and scripts.

### Environment variables

Create a `.env` file in each service. Never commit these files.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Auth, Project, File, Payment | MongoDB connection string |
| `REDIS_URL` | Gateway, Auth, Project | Redis connection |
| `RAZORPAY_KEY_ID` | Payment | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | Payment | Razorpay secret (keep private) |
| `AUTH_SERVICE` | Payment, AI | Auth service URL |
| `FILE_SERVICE_URL` | Terminal, AI | File service URL |
| `OPENROUTER_API_KEY` | AI | Model access (confirm the exact name in code) |
| Firebase credentials | Auth | Firebase Admin SDK (confirm names) |
| Frontend URL | Gateway, Terminal | CORS origin |

Add a `.env.example` file with these names and empty values, so others can set up quickly.

## API overview

| Route (via gateway) | Auth required | Description |
| --- | --- | --- |
| `POST /api/auth/login` | No | Verify Firebase token, create session |
| `GET /api/auth/logout` | No | End session |
| `GET /api/me` | Yes | Current user |
| `/api/project` | Yes | Create, list, star, open, delete projects |
| `/api/file` | Yes | Files, folders and project tree |
| `POST /api/ai/chat` | Yes | Stream AI agent events (SSE) |
| `/api/payment` | Yes | Create Razorpay order, verify payment |
| `/socket.io` | Terminal WebSocket | Interactive shell |

## Screenshots

<!-- Add 3 to 4 images: dashboard, IDE with AI chat, terminal, pricing page -->

| Dashboard | IDE with AI chat |
| --- | --- |
| ![Dashboard](./docs/dashboard.png) | ![IDE](./docs/ide.png) |

## Roadmap

- [ ] Authenticate the terminal WebSocket and isolate each user session in its own container
- [ ] Ownership checks on every project and file query
- [ ] Make credit APIs internal-only and add a service-to-service secret
- [ ] Idempotent payment verification with retry and Razorpay webhooks
- [ ] Rate limiting and a step limit for the agent loop
- [ ] Persist chat history on the server
- [ ] Automated tests and CI

## Author

**Shubham**, B.Tech, Netaji Subhas University of Technology
[GitHub](<your-github-link>) | [LinkedIn](<your-linkedin-link>)
