# Understanding the Model Context Protocol (MCP): From Web Apps to LLMs

## Introduction: A Tale of Two ChatGPTs

**Thought Experiment**: Imagine two versions of ChatGPT.

**Version 1 - ChatGPT with HTTP Only** (What exists today)
You visit chat.openai.com and type: "Analyze the sales data in my quarterly_report.xlsx file."

ChatGPT responds: "I'm sorry, I cannot access files on your computer. However, if you copy and paste the data here, I'd be happy to analyze it for you!"

You manually copy 500 rows from Excel and paste them into the chat. ChatGPT analyzes it, but the connection closes after each message. Every new question requires sending the entire conversation history again.

**Version 2 - ChatGPT with MCP** (The future)
You open ChatGPT (now MCP-enabled) and type: "Analyze the sales data in my quarterly_report.xlsx file."

ChatGPT responds: "I'll read your file now." It connects to your filesystem via MCP, reads the Excel file, analyzes the data, creates visualizations, and saves a summary report - all without you copying/pasting anything. The connection stays open, and ChatGPT can use tools as needed.

**What changed?** The protocol.

### The Pre-MCP World

Before MCP, connecting LLMs to data sources meant building custom integrations. Want your LLM to access Slack? Build a custom Slack integration. Want it to query your database? Build another custom integration. Every organization built bespoke solutions, creating a fragmented ecosystem where tools couldn't be shared or reused.

**Our Through-Line Example**: Throughout this guide, we'll use ChatGPT to compare HTTP (the web protocol you know) versus MCP (the new protocol for LLM tool access).

---

## Part 1: The HTTP Baseline (What You Already Know) 🌐

Before we dive into MCP, let's establish a solid understanding of HTTP - the protocol that powers the web and most APIs you've interacted with.

### The ChatGPT Web App Architecture

When you use ChatGPT through your browser, here's what's happening under the hood:

```
┌─────────┐                    ┌──────────────┐
│   You   │ ─── Message ───>   │   Browser    │
└─────────┘                    └──────────────┘
                                      │
                                      │ HTTP POST Request
                                      │ (with your message)
                                      ▼
                              ┌───────────────┐
                              │  OpenAI API   │
                              │    Servers    │
                              └───────────────┘
                                      │
                                      │ HTTP Response
                                      │ (ChatGPT's reply)
                                      ▼
┌─────────┐                    ┌──────────────┐
│   You   │ <─── Response ──   │   Browser    │
└─────────┘                    └──────────────┘

Connection closes ❌
```

**Key Components**:
- **Client**: Your web browser (Chrome, Firefox, Safari)
- **Server**: OpenAI's API servers (running ChatGPT)
- **Protocol**: HTTP/HTTPS
- **Communication Pattern**: Request → Response → Close

### HTTP in Action: A ChatGPT Conversation

Let's see what an HTTP request to ChatGPT actually looks like in code:

```typescript
// Example: Sending a message to ChatGPT via HTTP
async function chatWithGPT(userMessage: string): Promise<string> {
  const API_KEY = "sk-..."; // Your OpenAI API key

  // Make HTTP POST request
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${API_KEY}`
    },
    body: JSON.stringify({
      model: "gpt-4",
      messages: [
        { role: "user", content: userMessage }
      ]
    })
  });

  // Parse JSON response
  const data = await response.json();

  // Extract the reply
  const reply = data.choices[0].message.content;

  // Connection is now closed
  return reply;
}

// Example usage
const answer = await chatWithGPT("What is the capital of France?");
console.log(answer); // "The capital of France is Paris."

// If we want to ask another question, we need a NEW request
const answer2 = await chatWithGPT("What about Spain?");
// This opens a NEW connection, server has NO CONTEXT from previous request
```

**What's happening here?**
1. ✅ We construct an HTTP request with headers and body
2. ✅ We send it to OpenAI's server
3. ✅ The server processes our request
4. ✅ We receive a JSON response
5. ❌ **The connection closes immediately**

### The HTTP Request Lifecycle

Let's break down the lifecycle of a single HTTP request in detail:

```typescript
console.log("🌐 HTTP REQUEST LIFECYCLE 🌐");
console.log("=".repeat(50));

// Phase 1: Connection Establishment
console.log("\n1️⃣ CONNECTION");
console.log("   Browser opens TCP connection to api.openai.com");
console.log("   TLS handshake for HTTPS");
console.log("   Status: Connected ✓");

// Phase 2: Send Request
console.log("\n2️⃣ REQUEST");
console.log("   Method: POST");
console.log("   Path: /v1/chat/completions");
console.log("   Headers: Content-Type, Authorization");
console.log("   Body: { model: 'gpt-4', messages: [...] }");
console.log("   Status: Sent ✓");

// Phase 3: Server Processing
console.log("\n3️⃣ PROCESSING");
console.log("   Server receives request");
console.log("   ChatGPT generates response");
console.log("   Server prepares JSON response");
console.log("   Status: Processing ✓");

// Phase 4: Receive Response
console.log("\n4️⃣ RESPONSE");
console.log("   Status Code: 200 OK");
console.log("   Headers: Content-Type: application/json");
console.log("   Body: { choices: [{ message: { content: '...' } }] }");
console.log("   Status: Received ✓");

// Phase 5: Connection Close
console.log("\n5️⃣ CLOSE");
console.log("   Connection terminates");
console.log("   No state preserved");
console.log("   Status: Closed ❌");
console.log("\n💡 To send another message, start from step 1 again!");
```

### HTTP Verbs: The Language of Web Communication

HTTP uses "verbs" (methods) to indicate what action to perform:

```typescript
// GET - Retrieve data (read-only)
const response = await fetch("https://api.example.com/users/123", {
  method: "GET"
});
// "Get me the user with ID 123"

// POST - Create new data or trigger an action
const response = await fetch("https://api.example.com/users", {
  method: "POST",
  body: JSON.stringify({ name: "Alice", email: "alice@example.com" })
});
// "Create a new user with this data"

// PUT - Update existing data (replace)
const response = await fetch("https://api.example.com/users/123", {
  method: "PUT",
  body: JSON.stringify({ name: "Alice Updated", email: "alice@example.com" })
});
// "Replace user 123 with this new data"

// DELETE - Remove data
const response = await fetch("https://api.example.com/users/123", {
  method: "DELETE"
});
// "Delete user 123"

// PATCH - Partial update
const response = await fetch("https://api.example.com/users/123", {
  method: "PATCH",
  body: JSON.stringify({ email: "newemail@example.com" })
});
// "Update just the email for user 123"
```

**For ChatGPT**: We primarily use `POST` because we're sending data (our message) and triggering an action (generating a response).

### The Stateless Problem

Here's where HTTP shows its limitations for AI interactions:

```typescript
// Conversation attempt with HTTP
async function conversationAttempt() {
  // First question
  console.log("You: What's the capital of France?");
  const answer1 = await chatWithGPT("What's the capital of France?");
  console.log(`ChatGPT: ${answer1}`);
  // Connection closes ❌

  // Follow-up question
  console.log("\nYou: What about Spain?");
  const answer2 = await chatWithGPT("What about Spain?");
  console.log(`ChatGPT: ${answer2}`);
  // New connection, no context! Server doesn't remember "capital"
  // Might respond: "What about Spain? Can you clarify?"

  // To maintain context, we need to send ENTIRE conversation history
  console.log("\nYou: What about Spain?");
  const answer3 = await chatWithGPT(
    `Previous conversation:
    User: What's the capital of France?
    Assistant: The capital of France is Paris.

    User: What about Spain?`
  );
  // Now it understands, but we had to re-send everything!
}
```

**The HTTP Limitation**:
- ❌ No built-in state/context
- ❌ Each request is independent
- ❌ Must re-send conversation history every time
- ❌ Server doesn't "remember" you between requests
- ✅ Works fine for stateless operations (fetch a web page, submit a form)

### Real-World HTTP Example: The ChatGPT Web Interface

Let's trace what happens when you use ChatGPT on the web:

```typescript
// Simplified version of what happens in chat.openai.com
interface Message {
  role: "user" | "assistant";
  content: string;
}

class ChatGPTWebApp {
  private conversationHistory: Message[] = [];

  async sendMessage(userMessage: string): Promise<string> {
    // 1. Add user message to local history (browser-side)
    this.conversationHistory.push({
      role: "user",
      content: userMessage
    });

    // 2. Send ENTIRE conversation to server via HTTP
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages: this.conversationHistory // Sending ALL previous messages!
      })
    });

    const data = await response.json();
    const assistantReply = data.choices[0].message.content;

    // 3. Add assistant reply to local history
    this.conversationHistory.push({
      role: "assistant",
      content: assistantReply
    });

    // 4. Connection closes
    return assistantReply;
  }
}

// Usage
const chat = new ChatGPTWebApp();

await chat.sendMessage("What's the capital of France?");
// HTTP Request includes: 1 message
// Response: "Paris"

await chat.sendMessage("What about Spain?");
// HTTP Request includes: 3 messages (Q1, A1, Q2)
// Response: "Madrid"

await chat.sendMessage("And Italy?");
// HTTP Request includes: 5 messages (Q1, A1, Q2, A2, Q3)
// Response: "Rome"

// Each request sends MORE data than the last!
```

**Key Insight**: The web app maintains state **client-side** (in your browser). The server is still stateless - it doesn't remember you. This works, but it's inefficient for long conversations.

### Visualizing HTTP's Strengths and Weaknesses

```typescript
// ✅ HTTP is GREAT for:
const examples_http_good = {
  "Fetching a web page": "GET https://wikipedia.org/wiki/France",
  "Submitting a form": "POST https://example.com/signup",
  "Getting data": "GET https://api.weather.com/forecast/paris",
  "One-off requests": "POST https://api.stripe.com/charge"
};

// ❌ HTTP is AWKWARD for:
const examples_http_awkward = {
  "Long conversations": "Must re-send entire history each time",
  "Streaming updates": "Requires SSE or WebSockets (extensions to HTTP)",
  "Tool execution": "LLM can't maintain connection to tools",
  "Stateful sessions": "Must use cookies/tokens + server-side storage",
  "Real-time collaboration": "Polling is inefficient"
};

// 🤔 What if we need an LLM to:
const llm_needs = [
  "Read a file",           // Needs file system access
  "Execute code",          // Needs runtime environment
  "Search the web",        // Needs search API access
  "Query a database",      // Needs database connection
  "Chain multiple tools"   // Needs persistent session
];

console.log("💡 HTTP can't easily give LLMs these capabilities!");
console.log("💡 This is where MCP comes in...");
```

---

## Part 1 Summary: HTTP Fundamentals ✅

We've established the baseline - how HTTP works for traditional web communication:

### What We Learned:
1. **HTTP Architecture**: Client (browser) ↔ Server (API)
2. **Request/Response Cycle**: Connect → Request → Process → Respond → Close
3. **HTTP Verbs**: GET, POST, PUT, DELETE, PATCH
4. **Statelessness**: Each request is independent, no memory between requests
5. **Workaround for Context**: Send entire conversation history each time

### Key Limitations for LLM Use Cases:
- ❌ No persistent connection to tools
- ❌ No efficient state management
- ❌ No dynamic capability discovery
- ❌ Awkward for multi-step tool workflows

### Our ChatGPT Example So Far:
- **HTTP Version**: You type in browser → HTTP POST → Server generates response → Connection closes
- **Problem**: If ChatGPT needed to read your local files, query your database, or execute code on your machine, HTTP doesn't provide an elegant solution

**Next Up**: Part 2 will introduce MCP and show how it solves these exact problems, enabling LLMs to maintain persistent connections to tools and capabilities!

---

*📝 Paused for review - Ready to continue with Part 2?*
