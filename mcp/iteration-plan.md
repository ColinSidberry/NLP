# ChatGPT MCP Demo - 5-Iteration Build Plan

## Overview

Building a full-stack ChatGPT MCP learning demo iteratively with validation checkpoints after each iteration.

---

## Iteration 1: Foundation + HTTP Mode Chat

**Goal:** Validate UI/UX and basic chat interaction
**Deliverable:** Simple chat interface that works with HTTP mode (mock backend)

### What you'll see:
- Chat interface where you can send messages
- Mock ChatGPT responses
- Basic layout/design
- Runnable locally (localhost:5173)

### What we build:
```
mcp-demo/
├── apps/
│   └── web/
│       ├── src/
│       │   ├── App.tsx
│       │   ├── main.tsx
│       │   ├── components/
│       │   │   └── chat/
│       │   │       ├── ChatInterface.tsx
│       │   │       ├── MessageBubble.tsx
│       │   │       └── InputBox.tsx
│       │   └── lib/
│       │       └── http/
│       │           └── HTTPClient.ts (mock responses)
│       ├── package.json
│       ├── vite.config.ts
│       └── tailwind.config.js
├── package.json
└── pnpm-workspace.yaml
```

### Review checkpoint:
- Does the chat UI look good?
- Is the interaction smooth?
- Is this the right foundation?

### Validation:
Run locally with `pnpm dev` → localhost:5173

**Estimated size:** ~200-300 lines of code

---

## Iteration 2: Real Backends (HTTP + MCP) + Message Viewer

**Goal:** Validate technical implementation and message visibility
**Deliverable:** Both HTTP and MCP modes working, can see JSON-RPC messages

### What you'll see:
- Toggle between HTTP and MCP modes
- Chat works in both modes
- Right panel shows actual JSON-RPC messages
- Real MCP connection to backend

### What we add:
```
apps/
├── api/                          # NEW: Backend
│   ├── src/
│   │   ├── server/MCPServer.ts
│   │   ├── tools/web_search.ts
│   │   └── http/traditional-api.ts
│   ├── api/mcp.ts
│   └── package.json
│
└── web/src/
    ├── components/
    │   ├── visualization/        # NEW: Message viewer
    │   │   └── MessageViewer.tsx
    │   └── ModeToggle.tsx        # NEW: HTTP/MCP toggle
    └── lib/
        └── mcp/MCPClient.ts      # NEW: Real MCP client
```

### Review checkpoint:
- Can you see the difference between HTTP and MCP message flows?
- Is the message viewer showing what you need?
- Does the MCP connection work?

### Validation:
Run locally:
- Frontend: `pnpm dev` → localhost:5173
- Backend: `pnpm dev:api` → localhost:3000

**Estimated size:** ~400-500 lines added

---

## Iteration 3: Learn Mode Framework + Steps 1-2

**Goal:** Validate pedagogical approach
**Deliverable:** Learn mode with first 2 steps working (HTTP Basics + The Problem)

### What you'll see:
- Click "Learn Mode" button
- Step 1: Explanation + interactive demo + code
- Step 2: Second lesson
- Navigation (Next/Previous)
- Can test if the teaching approach works

### What we add:
```
apps/web/src/
├── pages/
│   ├── LearnPage.tsx       # NEW
│   └── PlaygroundPage.tsx  # Existing chat moved here
├── components/
│   └── learn/              # NEW: Learn mode components
│       ├── LearnLayout.tsx
│       ├── StepContent.tsx
│       ├── CodeBlock.tsx
│       ├── InteractiveDemo.tsx
│       └── StepNavigation.tsx
└── content/
    └── lessons.ts          # NEW: Content for steps 1-2 only
```

### The 2 Steps:
1. **Step 1: HTTP Basics** - What is HTTP, request/response, stateless
2. **Step 2: The Stateless Problem** - Why this is a problem for LLMs with tools

### Review checkpoint:
- Does this teaching style work for you?
- Is the explain → code → try flow effective?
- Should we adjust the pedagogy before building all 7 steps?

### Validation:
Run locally → Click "Learn Mode" → Go through steps 1-2

**Estimated size:** ~300-400 lines added

---

## Iteration 4: Complete All Learn Steps (3-7)

**Goal:** Content completion
**Deliverable:** All 7 learn mode steps complete

### What you'll see:
- Full learning journey from HTTP → MCP mastery
- All 7 steps with explanations, code, and demos
- Complete pedagogical experience

### What we add:
```
apps/web/src/content/lessons.ts
  # Add steps 3-7:
  # Step 3: Enter MCP - The Handshake
  # Step 4: Tool Discovery
  # Step 5: Tool Execution
  # Step 6: Side-by-Side Comparison
  # Step 7: Architecture & Patterns
```

### The Full 7 Steps:
1. HTTP Basics ✅ (from Iteration 3)
2. The Stateless Problem ✅ (from Iteration 3)
3. **Enter MCP - The Handshake** - Initialize request/response
4. **Tool Discovery** - Dynamic capability discovery with `tools/list`
5. **Tool Execution** - Using tools with `tools/call`
6. **Side-by-Side Comparison** - Same task in HTTP vs MCP
7. **Architecture & Patterns** - Design patterns, SSE, when to use MCP

### Review checkpoint:
- Is the content accurate and clear?
- Does the progression make sense?
- Any gaps in understanding?

### Validation:
Run locally → Go through all 7 steps

**Estimated size:** ~400-500 lines added (mostly content)

---

## Iteration 5: Polish + Portfolio Ready

**Goal:** Production-ready
**Deliverable:** Polished, deployable portfolio piece

### What you'll see:
- Professional homepage
- Smooth animations/transitions
- Better styling
- README with screenshots
- Responsive design
- Deployed to Vercel

### What we add:
```
apps/web/src/
├── pages/HomePage.tsx      # NEW: Landing page
├── components/
│   ├── layout/             # Improved layout components
│   │   ├── AppLayout.tsx
│   │   └── Navbar.tsx
│   └── visualization/
│       └── FlowDiagram.tsx # Visual diagrams for architecture
└── styles/                 # Additional polish

README.md                   # Documentation with screenshots
```

### Review checkpoint:
- Is this portfolio-ready?
- Does it tell your story well?
- Ready to ship?

### Validation:
- Run locally for final check
- Deploy to Vercel
- Share live URL

**Estimated size:** ~200-300 lines + polish

---

## How We'll Work Through Each Iteration

**For each iteration:**

1. **I build it** (in one session)
2. **You review it locally:**
   ```bash
   cd mcp-demo
   pnpm install
   pnpm dev
   # Open localhost:5173
   ```
3. **You give feedback:**
   - "This looks good, continue"
   - "Change X before moving on"
   - "Let's pivot to Y approach"
4. **We adjust if needed**
5. **Move to next iteration**

---

## Validation Methods

### Local Development (Iterations 1-5)
```bash
# Clone/pull latest
git pull

# Install dependencies
pnpm install

# Run frontend
pnpm dev
# → localhost:5173

# Run backend (from Iteration 2+)
pnpm dev:api
# → localhost:3000
```

**You validate by:**
- Opening localhost:5173 in browser
- Testing the features
- Checking if it matches your vision
- Giving feedback

### Vercel Deployment (Optional until Iteration 5)
- Can deploy any iteration to Vercel if you want to see it live
- But local development is faster for iteration/feedback
- Final deployment happens in Iteration 5

---

## Tech Stack

### Frontend
- React 18 with TypeScript
- Vite (dev server + build tool)
- TailwindCSS (styling)
- Zustand (state management)
- React Router (navigation)
- @modelcontextprotocol/sdk (MCP client)

### Backend
- Node.js 20+ with TypeScript
- @modelcontextprotocol/sdk (MCP server)
- Vercel Serverless Functions
- SSE (Server-Sent Events) transport

### Development
- pnpm (package manager)
- TypeScript 5+
- ESLint + Prettier

### Deployment
- Vercel (free tier)
- GitHub

---

## Success Criteria by Iteration

### ✅ Iteration 1 Complete When:
- Chat interface loads and looks good
- Can send messages and receive mock responses
- Basic styling is acceptable
- You say "this foundation looks good"

### ✅ Iteration 2 Complete When:
- Can toggle between HTTP and MCP modes
- Message viewer shows JSON-RPC messages
- Backend connects successfully
- You understand the technical difference

### ✅ Iteration 3 Complete When:
- Learn mode is accessible
- Steps 1-2 are clear and effective
- Navigation works
- You confirm the pedagogical approach works

### ✅ Iteration 4 Complete When:
- All 7 steps are complete
- Content is accurate
- Learning journey makes sense
- No major gaps in understanding

### ✅ Iteration 5 Complete When:
- App is polished and professional
- Deployed to Vercel
- README is complete
- You're proud to share it as a portfolio piece

---

## Next Steps

**Ready to start Iteration 1?**

I'll create:
- Project structure
- Simple chat interface
- HTTP mode with mock responses
- Basic TailwindCSS styling
- Runnable on localhost:5173

You'll validate by running `pnpm dev` and testing the chat UI locally.
