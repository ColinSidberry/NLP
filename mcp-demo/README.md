# ChatGPT MCP Demo

An interactive educational project demonstrating the difference between traditional HTTP communication and the Model Context Protocol (MCP) for LLM tool integration.

## Current Status: Iteration 3 ✅

**What's implemented:**
- ✅ HTTP Mode - Traditional stateless chat
- ✅ MCP Mode - Stateful connection with tools
- ✅ Real MCP backend with JSON-RPC
- ✅ Web search tool (mock)
- ✅ Database query tool (mock)
- ✅ Message viewer showing JSON-RPC messages
- ✅ Mode toggle (HTTP ↔ MCP)
- ✅ **Learn Mode** - Guided tutorial with 2 steps
- ✅ **Playground Mode** - Free exploration
- ✅ **Homepage** - Landing page with mode selection

**Coming next:**
- Iteration 4: Add remaining steps 3-7 to Learn Mode
- Iteration 5: Polish and deploy

## Getting Started

### Prerequisites
- Node.js 20+
- pnpm (install with `npm install -g pnpm`)

### Installation

```bash
# Install dependencies
pnpm install
```

### Running the App

**You need TWO terminal windows:**

**Terminal 1 - Backend (MCP Server):**
```bash
pnpm dev:api
```
This starts the MCP server on http://localhost:3000

**Terminal 2 - Frontend (React App):**
```bash
pnpm dev
```
This starts the frontend on http://localhost:5173

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
mcp-demo/
├── apps/
│   ├── api/                       # MCP Server (Backend)
│   │   ├── src/
│   │   │   ├── tools/             # MCP tools
│   │   │   │   ├── web_search.ts
│   │   │   │   └── database_query.ts
│   │   │   └── index.ts           # Express + MCP server
│   │   └── package.json
│   │
│   └── web/                       # React Frontend
│       ├── src/
│       │   ├── components/
│       │   │   ├── chat/          # Chat UI
│       │   │   └── visualization/ # Message viewer
│       │   └── lib/
│       │       ├── http/          # HTTP client
│       │       ├── mcp/           # MCP client
│       │       └── store/         # State management
│       └── package.json
├── package.json
└── pnpm-workspace.yaml
```

## Iteration 3: What to Test

### 1. Homepage
- Visit http://localhost:5173
- See the landing page with two options:
  - **Learn Mode** - Guided tutorial
  - **Playground** - Free exploration

### 2. Learn Mode
- Click "Learn Mode" from homepage
- Navigate through 2 steps:
  - **Step 1: HTTP Basics** - Understand HTTP request/response
  - **Step 2: The Stateless Problem** - Why HTTP is awkward for LLMs
- Use Previous/Next buttons to navigate
- Read explanations, code examples, and key points
- Try the interactive demo on the right side
- Click "Go to Playground" to switch modes

### 3. Playground Mode
- Click "Playground" from homepage (or from Learn Mode)
- Free exploration with HTTP/MCP toggle
- Click "Learn Mode" to go back to tutorial

### 4. Educational Flow
- Does the step-by-step approach work?
- Are the explanations clear?
- Is the code readable?
- Does the side-by-side layout (lesson + demo) make sense?

---

## Previous Iterations

### Iteration 2: What to Test

### 1. HTTP Mode (Default)
- Send messages in HTTP mode
- Notice: stateless, no tools available
- Each message is independent

### 2. Switch to MCP Mode
- Click "MCP" toggle in header
- Watch the connection establish
- See "Connected to MCP Server" status
- Available tools will be listed

### 3. Use MCP Tools
Try these queries in MCP mode:
- **"Search for MCP protocol"** - Uses web_search tool
- **"Search for Paris"** - Uses web_search tool
- **"Query the database for users"** - Uses database_query tool
- **"What can you do?"** - Shows available tools

### 4. Message Viewer (MCP Mode Only)
- Right panel shows JSON-RPC messages
- Watch the message flow:
  - Initialize handshake
  - tools/list request
  - tools/call requests
- See the difference between HTTP and MCP!

### 5. Compare Both Modes
- Toggle between HTTP and MCP
- Ask the same question in both modes
- See how MCP can use tools, HTTP cannot

## Troubleshooting

**"Failed to connect to MCP server"**
- Make sure backend is running: `pnpm dev:api`
- Check http://localhost:3000/health

**Changes not showing up**
- Restart both frontend and backend
- Clear browser cache

## Feedback

After testing, provide feedback on:
- Can you see the difference between HTTP and MCP?
- Is the message viewer helpful?
- Do the tools work as expected?
- Ready to move to Iteration 3 (Learn Mode)?
