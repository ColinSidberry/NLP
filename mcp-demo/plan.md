# MCP Visual Learning Experience - Implementation Plan

## Project Goal
Build an interactive educational web app to teach the Model Context Protocol (MCP) through visual demonstrations of the Host-Client-Server architecture, comparing the pre-MCP world (custom HTTP APIs) with MCP's standardized approach.

---

## Narrative Arc

### **Overall Story:**
1. Understand what a protocol is (using HTTP as example)
2. See how LLMs integrated with tools before MCP (custom APIs + function calling)
3. Learn MCP's architecture and see it in action through animated visualizations
4. Deep dive into MCP message flows: handshake, discovery, execution, chaining

---

## Step-by-Step Breakdown

### **Step 1: What is a Protocol?**

#### Left Panel: Explanation
```markdown
# What is a Protocol?

A protocol is a standardized agreement for how two systems communicate.

It defines:
- What to send
- How to format it
- What to expect back

Think of it like a language with grammar rules.

## HTTP as an Example

HTTP (HyperText Transfer Protocol) is how browsers talk to servers.

The protocol defines:
- **Requester sends:** HTTP verb (GET/POST), headers, body
- **Receiver expects:** These specific parts in a specific format
- **Receiver responds:** Status code, headers, response body

Let's see it in action →
```

#### Right Panel: Interactive HTTP Demo
**Component:** `HTTPDemo.tsx`

**Features:**
- Clickable stages: [1] [2] [3] [4] [5]
- Visual: Browser ──→ Server diagram
- Each stage shows different part of the cycle

**Stages:**
1. **Request Created** - Show HTTP verb, headers, body
   ```
   POST /api/chat HTTP/1.1
   Content-Type: application/json

   { "message": "Hello!" }
   ```

2. **Request Sent** - Animate arrow from browser to server

3. **Server Receives** - Highlight what server "expects" to receive

4. **Server Processes** - Show server generating response

5. **Response Sent** - Show status code, headers, response body
   ```
   HTTP/1.1 200 OK
   Content-Type: application/json

   { "reply": "Hi there!" }
   ```

6. **Connection Closes** - Emphasize stateless nature (❌ connection closed)

**Key Point:** "HTTP is a protocol - a standardized way to communicate. The LLM world needed something similar..."

---

### **Step 2: The Pre-MCP World - Custom APIs**

#### Left Panel: Explanation
```markdown
# How LLMs Used Tools Before MCP

Before MCP existed, connecting LLMs to tools meant:
- Building custom HTTP APIs for each tool
- Describing your API to the LLM (JSON schema)
- Manually orchestrating every call
- Handling all the integration yourself

## OpenAI's Function Calling

This was the dominant approach. Let's see how it works →
```

#### Right Panel: Function Calling Demo
**Component:** `FunctionCallingDemo.tsx`

**Features:**
- Clickable stages showing the full workflow
- Highlights the pain points

**Stages:**
1. **User asks question**
   ```
   User: "What's the weather in Boston?"
   ```

2. **You describe your API to OpenAI**
   ```json
   {
     "name": "get_weather",
     "description": "Get current weather for a city",
     "parameters": {
       "type": "object",
       "properties": {
         "city": { "type": "string" }
       }
     }
   }
   ```

3. **LLM generates function call**
   ```json
   {
     "name": "get_weather",
     "arguments": { "city": "Boston" }
   }
   ```

4. **Your code makes HTTP request**
   ```
   POST https://your-weather-api.com/weather
   { "city": "Boston" }
   ```

5. **Your API responds**
   ```json
   { "temp": 72, "condition": "sunny" }
   ```

6. **You send result back to LLM** (in next message)
   ```
   New HTTP request to OpenAI with conversation history + result
   ```

**Problems Highlighted:**
- ❌ Multiple HTTP calls (disconnected)
- ❌ No standardization (every API is different)
- ❌ Manual orchestration required
- ❌ Can't easily chain operations
- ❌ You handle all the plumbing

**Key Point:** "This works, but it's not scalable. Every tool needs a custom integration. What if there was a standard protocol?"

---

### **Step 3: Enter MCP - The Architecture**

#### Left Panel: Explanation
```markdown
# The Model Context Protocol

MCP is a standardized protocol for LLM-tool communication.

Instead of custom APIs, everything speaks MCP.

## The Three Components:

**MCP Host:** The LLM application (e.g., Claude Desktop)
- Decides when to use tools
- Sends user messages
- Receives tool results

**MCP Client:** The protocol connector
- Translates between Host and Server
- Handles JSON-RPC messages
- Manages the connection

**MCP Server:** Your tools/services
- Implements the tools (web_search, database_query, etc.)
- Responds to MCP requests
- Returns results

## The Key Difference:

HTTP: Custom integration for each tool
MCP: One protocol, many tools

Let's see the handshake →
```

#### Right Panel: Architecture + Handshake Animation
**Component:** `SequenceDiagram.tsx` (first use)

**Visual:**
```
     HOST              CLIENT             SERVER
      │                  │                  │
      │  (1) initialize  │                  │
      ├─────────────────>│                  │
      │                  │  (2) initialize  │
      │                  ├─────────────────>│
      │                  │  (3) initialized │
      │                  │<─────────────────┤
      │  (4) ready       │                  │
      │<─────────────────┤                  │
```

**Animation:**
- Messages animate across arrows (800ms per message)
- Click any message to see full JSON
- Inspector panel shows console logs in sync

**Example JSON (when user clicks message 2):**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "roots": { "listChanged": true }
    },
    "clientInfo": {
      "name": "mcp-demo",
      "version": "1.0.0"
    }
  }
}
```

**Console Logs (Inspector Panel):**
```
[MCP] 📡 Starting handshake...
[MCP] → initialize { protocolVersion: "2024-11-05" }
[MCP] ← initialized { serverInfo: {...}, capabilities: {...} }
[MCP] ✓ Handshake complete - connection is persistent
```

**Key Point:** "Unlike HTTP, the connection stays open. All future communication happens in this session."

---

### **Step 4: Tool Discovery**

#### Left Panel: Explanation
```markdown
# Dynamic Tool Discovery

## The HTTP Way:
You had to hardcode which tools exist and their schemas.

## The MCP Way:
The server advertises what tools it has via `tools/list`.

The Host can ask: "What can you do?"
The Server responds: "I can web_search and database_query"

This is dynamic - tools can be added/removed without changing the client.

Let's see it in action →
```

#### Right Panel: Live Demo
**Component:** `SequenceDiagram.tsx` + Chat Interface

**Left side: Chat Interface**
```
┌──────────────────────┐
│ User:                │
│ "What tools do you   │
│  have?"              │
│                      │
│ [Send]               │
└──────────────────────┘

Status: Discovering tools...
```

**Right side: Sequence Diagram**
```
     HOST              CLIENT             SERVER
      │                  │                  │
      │  tools/list      │                  │
      ├─────────────────>│                  │
      │                  │  tools/list      │
      │                  ├─────────────────>│
      │                  │  result          │
      │                  │<─────────────────┤
      │  [2 tools found] │                  │
      │<─────────────────┤                  │
```

**Inspector Panel - Messages Tab:**
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list"
}

Response:
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "tools": [
      {
        "name": "web_search",
        "description": "Search the web for information",
        "inputSchema": {
          "type": "object",
          "properties": {
            "query": { "type": "string" }
          },
          "required": ["query"]
        }
      },
      {
        "name": "database_query",
        "description": "Query the database",
        "inputSchema": {
          "type": "object",
          "properties": {
            "sql": { "type": "string" }
          },
          "required": ["sql"]
        }
      }
    ]
  }
}
```

**Key Point:** "The server tells the client what it can do. No hardcoding required."

---

### **Step 5: Tool Execution**

#### Left Panel: Explanation
```markdown
# Calling Tools

Now that we know what tools exist, let's use one.

## The Flow:
1. Host decides to use a tool
2. Client sends `tools/call` request
3. Server executes the tool
4. Server returns results
5. All within the same persistent connection

Watch the message flow →
```

#### Right Panel: Live Demo
**Left side: Chat Interface**
```
┌──────────────────────┐
│ User:                │
│ "Search for cats"    │
│                      │
│ Assistant:           │
│ Searching...         │
│                      │
│ Found 3 results:     │
│ 1. Cats are...       │
│ 2. Cat behavior...   │
│ 3. Cat breeds...     │
└──────────────────────┘
```

**Right side: Sequence Diagram (Animated)**
```
     HOST              CLIENT             SERVER
      │                  │                  │
      │  call web_search │                  │
      ├─────────────────>│                  │
      │                  │  tools/call      │
      │                  ├─────────────────>│
      │                  │  (processing...) │
      │                  │  result          │
      │                  │<─────────────────┤
      │  [3 results]     │                  │
      │<─────────────────┤                  │
```

**Animation Details:**
- Each arrow animates over 1 second (configurable)
- "processing..." shows a pulsing indicator on Server node
- Messages slide along the arrow path

**Inspector - Console Tab:**
```
[MCP] 🔧 Calling tool: web_search
[MCP] → tools/call { name: "web_search", arguments: { query: "cats" } }
[MCP] Server is processing...
[MCP] ← Result received: 3 items
[MCP] ✅ Tool execution complete
```

**Inspector - Messages Tab (click to expand):**
```json
Request:
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "web_search",
    "arguments": {
      "query": "cats"
    }
  }
}

Response:
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "1. Cats are independent pets...\n2. Cat behavior is...\n3. Cat breeds include..."
      }
    ]
  }
}
```

**Key Point:** "One connection, one conversation. The tool call happens within the same session."

---

### **Step 6: Multi-Step Workflow (The Payoff)**

#### Left Panel: Explanation
```markdown
# Chaining Tools

Here's where MCP really shines.

You can chain multiple tools together in one conversation.

## Example:
"Search for recent AI papers, then save the top 3 to my database"

This requires:
1. Call web_search
2. Get results
3. Call database_query (save operation)
4. Confirm saved

All in one persistent session.

## Compare to HTTP approach:
- Multiple disconnected API calls
- Re-send context every time
- Manual state management
- Complex orchestration code

Watch MCP handle it seamlessly →
```

#### Right Panel: Live Demo
**Left side: Chat Interface**
```
┌──────────────────────────┐
│ User:                    │
│ "Search for AI papers    │
│  and save the top 3 to   │
│  my database"            │
│                          │
│ Assistant:               │
│ 1. Searching...          │
│ 2. Found 5 papers        │
│ 3. Saving top 3...       │
│ 4. ✓ Saved successfully  │
└──────────────────────────┘
```

**Right side: Sequence Diagram (Multi-step)**
```
     HOST              CLIENT             SERVER
      │                  │                  │
      │  call web_search │                  │
      ├─────────────────>│                  │
      │                  │  tools/call      │
      │                  ├─────────────────>│
      │                  │  result (5 items)│
      │                  │<─────────────────┤
      │  [5 results]     │                  │
      │<─────────────────┤                  │
      │                  │                  │
      │  call db_query   │                  │
      ├─────────────────>│                  │
      │                  │  tools/call      │
      │                  ├─────────────────>│
      │                  │  result (saved)  │
      │                  │<─────────────────┤
      │  [saved ✓]       │                  │
      │<─────────────────┤                  │
```

**Side-by-side Comparison Panel (appears after animation):**
```
┌─────────────────────────────────────────────────────┐
│ HTTP Approach        │  MCP Approach                │
│ ─────────────────────────────────────────────────   │
│ 1. POST /search      │  1. tools/call web_search   │
│    (new connection)  │     (same connection)        │
│ 2. Parse response    │  2. Get result               │
│ 3. POST /chat        │  3. tools/call db_query     │
│    (send context +   │     (same connection)        │
│     results)         │  4. Get result               │
│ 4. Parse LLM output  │                              │
│ 5. POST /database    │  ✓ One persistent session   │
│    (new connection)  │  ✓ Stateful                 │
│ 6. POST /chat again  │  ✓ Simple orchestration     │
│                      │                              │
│ ❌ 4 HTTP requests   │  ✅ 1 MCP session           │
│ ❌ Stateless         │                              │
│ ❌ Manual plumbing   │                              │
└─────────────────────────────────────────────────────┘
```

**Key Point:** "MCP makes complex workflows simple. One session, many tools, persistent context."

---

### **Step 7: Architecture & Takeaways**

#### Left Panel: Summary
```markdown
# MCP Architecture Overview

## What We've Learned:

### MCP is a Protocol
Like HTTP, but designed specifically for LLM-tool communication.

### Three Components:
- **Host:** The LLM app (Claude Desktop)
- **Client:** Protocol handler (speaks JSON-RPC)
- **Server:** Your tools

### Key Features:
- **Persistent connections** (not stateless like HTTP)
- **Dynamic discovery** (tools/list)
- **Standardized execution** (tools/call)
- **One session, many tools**

### Transport Layer:
MCP runs ON TOP of:
- WebSockets (for remote connections)
- SSE (for streaming)
- stdio (for local processes)

MCP is the application protocol.
WebSocket/SSE/stdio is the transport.

## When to Use MCP:

✅ Building LLM integrations with multiple tools
✅ Need persistent context across tool calls
✅ Want standardized tool definitions
✅ Chaining multiple operations

❌ Simple one-off API calls
❌ Non-LLM applications

## Next Steps:

1. Explore the MCP SDK
2. Build your own MCP server
3. Integrate with Claude Desktop
4. Read the spec: https://modelcontextprotocol.io

Try the Playground to experiment →
```

#### Right Panel: Architecture Diagram + Resources
```
┌──────────────────────────────────────┐
│       Complete MCP Architecture      │
│                                      │
│  ┌────────────────────────────┐     │
│  │      Application Layer      │     │
│  │                             │     │
│  │     ┌──────────┐            │     │
│  │     │   HOST   │            │     │
│  │     │ (Claude) │            │     │
│  │     └─────┬────┘            │     │
│  │           │ JSON-RPC 2.0    │     │
│  │     ┌─────▼────┐            │     │
│  │     │  CLIENT  │            │     │
│  │     └─────┬────┘            │     │
│  └───────────┼─────────────────┘     │
│              │                       │
│  ┌───────────▼─────────────────┐     │
│  │     Transport Layer          │     │
│  │  (WebSocket/SSE/stdio)       │     │
│  └───────────┬─────────────────┘     │
│              │                       │
│  ┌───────────▼─────────────────┐     │
│  │      MCP SERVER             │     │
│  │  ┌──────────────────────┐   │     │
│  │  │ Tools:               │   │     │
│  │  │ - web_search         │   │     │
│  │  │ - database_query     │   │     │
│  │  │ - file_operations    │   │     │
│  │  └──────────────────────┘   │     │
│  └─────────────────────────────┘     │
│                                      │
│  Resources:                          │
│  • MCP Spec: modelcontextprotocol.io│
│  • SDK: @modelcontextprotocol/sdk   │
│  • Examples: github.com/...         │
└──────────────────────────────────────┘
```

---

## Technical Implementation

### Components to Create

#### 1. `HTTPDemo.tsx`
```typescript
interface HTTPDemoProps {}

export function HTTPDemo() {
  const [currentStage, setCurrentStage] = useState(0);

  const stages = [
    { title: "Request Created", content: "POST /api/chat..." },
    { title: "Request Sent", content: "→ Sending..." },
    { title: "Server Receives", content: "✓ Received" },
    { title: "Server Processes", content: "⚙️ Processing..." },
    { title: "Response Sent", content: "← Sending response..." },
    { title: "Connection Closes", content: "❌ Closed" }
  ];

  return (
    <div className="http-demo">
      <div className="stage-controls">
        {stages.map((_, i) => (
          <button onClick={() => setCurrentStage(i)}>[{i+1}]</button>
        ))}
      </div>
      <div className="stage-content">
        <h3>{stages[currentStage].title}</h3>
        <pre>{stages[currentStage].content}</pre>
      </div>
    </div>
  );
}
```

#### 2. `FunctionCallingDemo.tsx`
Similar structure to HTTPDemo, but with 6 stages showing the function calling workflow.

#### 3. `SequenceDiagram.tsx`
```typescript
interface Message {
  id: number;
  from: 'host' | 'client' | 'server';
  to: 'host' | 'client' | 'server';
  method: string;
  params?: any;
  result?: any;
}

interface SequenceDiagramProps {
  messages: Message[];
  speed?: number; // ms per message
  autoPlay?: boolean;
}

export function SequenceDiagram({ messages, speed = 1000, autoPlay = true }) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(autoPlay);

  // Animation logic
  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      if (currentMessageIndex < messages.length - 1) {
        setCurrentMessageIndex(i => i + 1);
      } else {
        setIsPlaying(false);
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [currentMessageIndex, isPlaying, messages.length, speed]);

  return (
    <svg className="sequence-diagram" viewBox="0 0 600 400">
      {/* Three vertical lines for Host, Client, Server */}
      <Node x={100} y={50} label="HOST" active={/* logic */} />
      <Node x={300} y={50} label="CLIENT" active={/* logic */} />
      <Node x={500} y={50} label="SERVER" active={/* logic */} />

      {/* Animated arrows */}
      {messages.slice(0, currentMessageIndex + 1).map((msg, i) => (
        <Arrow
          key={i}
          from={getNodeX(msg.from)}
          to={getNodeX(msg.to)}
          y={100 + i * 60}
          label={msg.method}
          animated={i === currentMessageIndex}
        />
      ))}

      {/* Controls */}
      <Controls
        isPlaying={isPlaying}
        onPlayPause={() => setIsPlaying(!isPlaying)}
        speed={speed}
        onSpeedChange={(newSpeed) => /* update speed */}
      />
    </svg>
  );
}
```

#### 4. `InspectorPanel.tsx`
```typescript
interface Log {
  timestamp: number;
  level: 'info' | 'success' | 'error';
  message: string;
  data?: any;
}

interface InspectorPanelProps {
  logs: Log[];
  messages: Message[];
}

export function InspectorPanel({ logs, messages }) {
  const [activeTab, setActiveTab] = useState<'console' | 'network' | 'messages'>('console');

  return (
    <div className="inspector-panel">
      <div className="tabs">
        <button onClick={() => setActiveTab('console')}>Console</button>
        <button onClick={() => setActiveTab('network')}>Network</button>
        <button onClick={() => setActiveTab('messages')}>Messages</button>
      </div>

      <div className="tab-content">
        {activeTab === 'console' && (
          <ConsoleView logs={logs} />
        )}
        {activeTab === 'network' && (
          <NetworkView messages={messages} />
        )}
        {activeTab === 'messages' && (
          <MessageTimeline messages={messages} />
        )}
      </div>
    </div>
  );
}
```

#### 5. `MessageTimeline.tsx`
```typescript
export function MessageTimeline({ messages }: { messages: Message[] }) {
  const [selectedMessage, setSelectedMessage] = useState<number | null>(null);

  return (
    <div className="message-timeline">
      <div className="timeline-list">
        {messages.map((msg, i) => (
          <div
            key={i}
            className="timeline-item"
            onClick={() => setSelectedMessage(i)}
          >
            <span className="arrow">→</span>
            <span className="method">{msg.method}</span>
            <span className="direction">{msg.from} → {msg.to}</span>
          </div>
        ))}
      </div>

      {selectedMessage !== null && (
        <div className="message-detail">
          <h4>Request:</h4>
          <SyntaxHighlightedJSON data={{
            jsonrpc: "2.0",
            id: messages[selectedMessage].id,
            method: messages[selectedMessage].method,
            params: messages[selectedMessage].params
          }} />

          {messages[selectedMessage].result && (
            <>
              <h4>Response:</h4>
              <SyntaxHighlightedJSON data={{
                jsonrpc: "2.0",
                id: messages[selectedMessage].id,
                result: messages[selectedMessage].result
              }} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
```

### Animation System

**Arrow Animation (SVG):**
```typescript
function Arrow({ from, to, y, label, animated }: ArrowProps) {
  return (
    <g>
      <line
        x1={from}
        y1={y}
        x2={to}
        y2={y}
        stroke="#4A90E2"
        strokeWidth={2}
        strokeDasharray={animated ? "5,5" : "none"}
        className={animated ? "animated-arrow" : ""}
      />
      <polygon
        points={`${to},${y} ${to-8},${y-4} ${to-8},${y+4}`}
        fill="#4A90E2"
      />
      <text x={(from + to) / 2} y={y - 10} textAnchor="middle" fontSize="12">
        {label}
      </text>
    </g>
  );
}
```

**CSS for animation:**
```css
@keyframes dash {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: 100; }
}

.animated-arrow {
  animation: dash 2s linear infinite;
}

.node.active {
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}
```

### Lesson Content Updates

**Update `lessons.ts`:**
```typescript
export const lessons: Lesson[] = [
  {
    id: 1,
    title: 'What is a Protocol?',
    description: 'Understanding protocols using HTTP as an example',
    explanation: `[Step 1 content from above]`,
    demoType: 'http',
    keyPoint: 'A protocol is a standardized agreement for communication, defining what to send, how to format it, and what to expect back.'
  },
  {
    id: 2,
    title: 'The Pre-MCP World',
    description: 'How LLMs integrated with tools before MCP',
    explanation: `[Step 2 content from above]`,
    demoType: 'function-calling',
    keyPoint: 'Custom HTTP APIs worked but required manual integration for each tool, with no standardization.'
  },
  {
    id: 3,
    title: 'Enter MCP',
    description: 'The Model Context Protocol architecture',
    explanation: `[Step 3 content from above]`,
    demoType: 'sequence',
    demoConfig: {
      scenario: 'handshake',
      messages: [
        { from: 'host', to: 'client', method: 'initialize', params: {...} },
        { from: 'client', to: 'server', method: 'initialize', params: {...} },
        { from: 'server', to: 'client', method: 'initialized', result: {...} },
        { from: 'client', to: 'host', method: 'ready' }
      ]
    },
    keyPoint: 'MCP provides persistent connections and standardized communication between LLMs and tools.'
  },
  // ... Steps 4-7
];
```

### Integration with Existing Code

**Modify `InteractiveDemo.tsx`:**
```typescript
import { HTTPDemo } from './HTTPDemo';
import { FunctionCallingDemo } from './FunctionCallingDemo';
import { SequenceDiagram } from './SequenceDiagram';

export function InteractiveDemo({ lesson }: { lesson: Lesson }) {
  switch (lesson.demoType) {
    case 'http':
      return <HTTPDemo />;
    case 'function-calling':
      return <FunctionCallingDemo />;
    case 'sequence':
      return (
        <div className="sequence-demo">
          <ChatInterface scenario={lesson.demoConfig.scenario} />
          <SequenceDiagram
            messages={lesson.demoConfig.messages}
            speed={1000}
          />
        </div>
      );
    default:
      return <div>Demo coming soon...</div>;
  }
}
```

**Update `LearnPage.tsx`:**
```typescript
export function LearnPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [showInspector, setShowInspector] = useState(false);
  const [logs, setLogs] = useState<Log[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  const currentLesson = lessons[currentStep];

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 text-white px-6 py-4">
        <h1>Learn MCP</h1>
        <button onClick={() => setShowInspector(!showInspector)}>
          {showInspector ? 'Hide' : 'Show'} Inspector
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 flex">
          {/* Left: Lesson */}
          <div className="w-1/2">
            <StepContent lesson={currentLesson} />
          </div>

          {/* Right: Demo */}
          <div className="w-1/2">
            <InteractiveDemo
              lesson={currentLesson}
              onLog={(log) => setLogs([...logs, log])}
              onMessage={(msg) => setMessages([...messages, msg])}
            />
          </div>
        </div>

        {/* Inspector Panel (Collapsible) */}
        {showInspector && (
          <div className="h-64 border-t">
            <InspectorPanel logs={logs} messages={messages} />
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="border-t px-8 py-4 flex justify-between">
        <button onClick={goToPrevious}>← Previous</button>
        <div>Step {currentStep + 1} of {lessons.length}</div>
        <button onClick={goToNext}>Next →</button>
      </div>
    </div>
  );
}
```

---

## Strategic Console Messages

Throughout the demos, inject helpful console logs:

**Step 3 (Handshake):**
```javascript
console.log('[MCP] 📡 Initializing connection...');
console.log('[MCP] → initialize', { protocolVersion: "2024-11-05" });
console.log('[MCP] ← initialized', { serverInfo: {...} });
console.log('[MCP] ✅ Handshake complete');
console.log('[MCP] 💡 Notice: Connection stays open (unlike HTTP)');
```

**Step 4 (Discovery):**
```javascript
console.log('[MCP] 🔍 Discovering available tools...');
console.log('[MCP] → tools/list');
console.log('[MCP] ← Found 2 tools:', ['web_search', 'database_query']);
console.log('[MCP] 💡 Tools are dynamically discovered, not hardcoded');
```

**Step 5 (Execution):**
```javascript
console.log('[MCP] 🔧 Executing tool: web_search');
console.log('[MCP] → tools/call', { name: 'web_search', arguments: {...} });
console.log('[MCP] Server is processing...');
console.log('[MCP] ← Result received:', { content: [...] });
console.log('[MCP] ✅ Tool execution complete');
console.log('[MCP] 💡 All within the same persistent session');
```

---

## Files Structure

```
/apps/web/src/
├── components/
│   ├── learn/
│   │   ├── StepContent.tsx (existing)
│   │   ├── InteractiveDemo.tsx (update)
│   │   ├── HTTPDemo.tsx (new)
│   │   ├── FunctionCallingDemo.tsx (new)
│   │   ├── SequenceDiagram.tsx (new)
│   │   ├── InspectorPanel.tsx (new)
│   │   ├── MessageTimeline.tsx (new)
│   │   └── ConsoleView.tsx (new)
│   └── ...
├── content/
│   └── lessons.ts (update with Steps 3-7)
├── pages/
│   └── LearnPage.tsx (update)
└── ...
```

---

## Implementation Phases

### Phase 1: Foundation Demos (Steps 1-2)
1. Create `HTTPDemo.tsx` with clickable stages
2. Create `FunctionCallingDemo.tsx` with workflow stages
3. Update `lessons.ts` with Step 1 & 2 content
4. Test navigation between steps

### Phase 2: Sequence Diagrams (Step 3)
1. Create `SequenceDiagram.tsx` with SVG animation
2. Implement message flow animation
3. Add pause/play controls
4. Test with handshake scenario

### Phase 3: Inspector Panel (Steps 4-5)
1. Create `InspectorPanel.tsx` with tabs
2. Create `ConsoleView.tsx` for logs
3. Create `MessageTimeline.tsx` for message history
4. Integrate with SequenceDiagram

### Phase 4: Advanced Demos (Steps 6-7)
1. Multi-step workflow animation
2. Side-by-side comparison panel
3. Architecture summary diagram
4. Final polish and testing

### Phase 5: Polish
1. Responsive design
2. Speed controls
3. Accessibility
4. Documentation

---

## Success Metrics

**Educational Goals:**
- User understands what a protocol is
- User sees the problems with pre-MCP approaches
- User understands Host-Client-Server architecture
- User can read JSON-RPC messages
- User sees the value of persistent connections

**Technical Goals:**
- Smooth animations (60fps)
- Accurate MCP message examples
- Clickable, inspectable demos
- Responsive layout
- Works in all modern browsers

---

## Next Steps After Implementation

1. **User Testing:** Get feedback on pedagogical clarity
2. **Content Refinement:** Adjust explanations based on feedback
3. **Visual Polish:** Animations, colors, transitions
4. **Deploy:** Vercel hosting
5. **Portfolio:** Screenshots, README, demo video
6. **Share:** Post on Twitter, Reddit, HN for feedback

---

## Reference Materials

- MCP Specification: https://modelcontextprotocol.io
- MCP SDK: https://github.com/modelcontextprotocol/sdk
- JSON-RPC 2.0: https://www.jsonrpc.org/specification
- Your MCP.pdf paper (for accurate technical details)
