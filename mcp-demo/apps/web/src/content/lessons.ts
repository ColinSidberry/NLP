export interface Lesson {
  id: number;
  title: string;
  description: string;
  explanation: string;
  code?: string;
  codeLanguage?: string;
  keyPoint: string;
}

export const lessons: Lesson[] = [
  {
    id: 1,
    title: 'What is a Protocol?',
    description: 'Understanding protocols using HTTP as an example',
    explanation: `Before we dive into the Model Context Protocol (MCP), let's understand what a "protocol" even means.

**What is a Protocol?**

A protocol is a standardized agreement for how two systems communicate. It defines:
- **What to send** (the message format)
- **How to format it** (the structure)
- **What to expect back** (the response)

Think of it like a language with grammar rules that both sides agree to follow.

**HTTP as an Example**

HTTP (HyperText Transfer Protocol) is the protocol that powers the web. When you visit a website, your browser and the server communicate using HTTP.

**The HTTP Agreement:**
- **Requester (Client) sends:** HTTP verb (GET, POST), headers, body
- **Receiver (Server) expects:** These specific parts in this format
- **Server responds:** Status code (200 OK, 404 Not Found), headers, response data

Because HTTP is a standard, any client can talk to any server that speaks HTTP.

**Why Are We Talking About HTTP?**

The world of LLMs needed a similar standardized way to handle communication between models and tools. Before MCP, developers used HTTP-based custom APIs. To understand why MCP is better, we'll first explore how HTTP works, then see what MCP does differently.

**Let's see HTTP in action →**`,
    code: `// Example HTTP request to Claude
POST /api/chat HTTP/1.1
Host: api.anthropic.com
Content-Type: application/json

{
  "message": "What is the capital of France?"
}

// The server knows what to expect because
// HTTP is a standardized protocol`,
    codeLanguage: 'http',
    keyPoint: 'A protocol is a standardized agreement for communication. HTTP is a familiar example - it defines how browsers and servers talk.'
  },
  {
    id: 2,
    title: 'The Pre-MCP World: Custom APIs',
    description: 'How LLMs integrated with tools before MCP existed',
    explanation: `Before the Model Context Protocol, connecting LLMs to external tools meant building custom HTTP APIs for each integration.

**The Function Calling Approach**

Function calling (used by Claude, GPT, and others) was the dominant pattern:

1. You describe your tool/API to the LLM using JSON schemas
2. The LLM generates a function call with parameters
3. **Your code** makes an HTTP request to your API
4. You send the result back to the LLM in a new HTTP request

**Example: Weather API**

If a user asks "What's the weather in Boston?", Claude can't directly call your weather API. Instead:
- You tell Claude: "I have a get_weather function that takes a city parameter"
- Claude responds: "Call get_weather with city='Boston'"
- **You** make the HTTP request to your weather API
- **You** send the result back to Claude in another HTTP request

**The Problems:**

❌ **Every tool needs a custom integration** - No standardization
❌ **Multiple disconnected HTTP requests** - LLM → Your code → API → Your code → LLM
❌ **Manual orchestration** - You handle all the plumbing
❌ **Can't chain operations easily** - "Search for X, then save to database" requires complex state management

**The Need for MCP:**

What if there was a standard protocol - like HTTP for the web - but specifically designed for LLM-tool communication? That's what MCP provides.

**Let's see function calling in action →**`,
    code: `// Claude Function Calling pattern (pre-MCP)
const response = await anthropic.messages.create({
  model: "claude-3-5-sonnet-20241022",
  messages: [{ role: "user", content: "What's the weather in Boston?" }],
  tools: [
    {
      name: "get_weather",
      description: "Get current weather for a city",
      input_schema: {
        type: "object",
        properties: {
          city: { type: "string" }
        }
      }
    }
  ]
});

// Claude responds with: { tool_use: { name: "get_weather", input: { city: "Boston" } } }

// YOU must now call your weather API via HTTP
const weatherData = await fetch("https://weather-api.com/current", {
  method: "POST",
  body: JSON.stringify({ city: "Boston" })
});

// Then send result back to Claude in ANOTHER HTTP request
const finalResponse = await anthropic.messages.create({
  messages: [
    ...previousMessages,
    { role: "user", content: [{ type: "tool_result", tool_use_id: "...", content: JSON.stringify(weatherData) }] }
  ]
});

// Multiple disconnected HTTP requests, manual orchestration`,
    codeLanguage: 'javascript',
    keyPoint: 'Before MCP, LLM tool integration required custom HTTP APIs and manual orchestration for each tool.'
  },
  {
    id: 3,
    title: 'Enter MCP: The Handshake',
    description: 'How MCP establishes a persistent connection',
    explanation: `Now let's see how the Model Context Protocol solves these problems.

**The Key Difference: Persistent Connections**

MCP runs over persistent transports:
- **stdio**: For local servers (same machine, process communication)
- **HTTP with optional SSE**: For remote servers (network communication)

Unlike HTTP request-response, these transports keep the connection open for the entire session.

**The Architecture: Host, Client, and Server**

Understanding the three participants is crucial:

- **HOST**: The LLM application (Claude Desktop, IDEs) that **manages MCP clients**
- **CLIENT**: Protocol component **inside the host** that maintains a **1:1 connection** with one server
- **SERVER**: Program that provides **tools, resources, and prompts**

**Important:** The Host CONTAINS the Client. They're not separate - the Client is code running inside the Host application. Messages flow directly Client ↔ Server.

**The 3-Step Handshake:**

Before any work happens, MCP requires a strict initialization sequence:

1. **Client → Server: \`initialize\` request**
   - Protocol version negotiation
   - Client declares capabilities (sampling, roots, elicitation)

2. **Server → Client: \`initialize\` response**
   - Server confirms protocol version
   - Server declares capabilities (tools, resources, prompts, logging)

3. **Client → Server: \`initialized\` notification**
   - Client confirms ready to begin operations
   - After this, normal requests can flow

**Client Capabilities (What the Client Provides):**
- **Sampling**: Server can request AI completions through the client
- **Roots**: Client defines filesystem boundaries for server access
- **Elicitation**: Server can request user information through the client

**Server Capabilities (What the Server Provides):**
- **Tools**: Executable functions the AI can call
- **Resources**: Read-only data sources (files, databases)
- **Prompts**: Reusable instruction templates

**Why This Matters:**

✅ **Version compatibility** - Both sides must agree on protocol version
✅ **Bidirectional features** - Client AND server declare what they support
✅ **Strict sequencing** - Prevents protocol errors
✅ **Security boundaries** - Client controls what server can access

**Click any arrow in the diagram to inspect the JSON-RPC messages →**`,
    code: `// STEP 1: Client sends initialize request
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "roots": {
        "listChanged": true
      },
      "sampling": {}
    },
    "clientInfo": {
      "name": "example-client",
      "version": "1.0.0"
    }
  }
}

// STEP 2: Server responds with its capabilities
{
  "jsonrpc": "2.0",
  "id": 1,  // Same ID as request
  "result": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "tools": {
        "listChanged": true
      },
      "resources": {
        "subscribe": true,
        "listChanged": true
      },
      "prompts": {
        "listChanged": true
      },
      "logging": {}
    },
    "serverInfo": {
      "name": "example-server",
      "version": "1.0.0"
    }
  }
}

// STEP 3: Client sends initialized notification
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized",
  "params": {}
}

// NOW the handshake is complete!
// Client and Server can begin normal operations.`,
    codeLanguage: 'json',
    keyPoint: 'MCP uses a strict 3-step handshake (initialize request → response → initialized notification) to negotiate capabilities between client and server.'
  },
  {
    id: 4,
    title: 'Discovering Available Tools',
    description: 'How the Client discovers what tools the Server offers',
    explanation: `Now that the handshake is complete, the Client can discover what tools are available on the Server.

**The tools/list Method**

MCP uses a standardized method called \`tools/list\` to request the catalog of available tools:

1. **Client → Server**: JSON-RPC request with method "tools/list"
2. **Server → Client**: Response with an array of tool definitions

**What's in a Tool Definition?**

Each tool includes:
- **name**: The identifier for the tool (e.g., "web_search", "read_file")
- **description**: Human-readable explanation of what the tool does
- **inputSchema**: JSON Schema defining the parameters the tool accepts

**Why This Matters:**

✅ **Standardized discovery** - Every MCP server exposes tools the same way
✅ **Self-documenting** - No need for separate API documentation
✅ **Dynamic** - The Client learns capabilities at runtime, not hardcoded
✅ **Type-safe** - JSON Schema provides validation rules

**Contrast with Pre-MCP:**

In the old function calling approach, you had to manually write the tool schemas in your client code. With MCP, the Server provides them dynamically.

**Click the arrows to see the tools/list request and response →**`,
    code: `// Client requests available tools
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list",
  "params": {}
}

// Server responds with tool definitions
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
            "query": {
              "type": "string",
              "description": "The search query"
            }
          },
          "required": ["query"]
        }
      },
      {
        "name": "read_file",
        "description": "Read contents of a file",
        "inputSchema": {
          "type": "object",
          "properties": {
            "path": {
              "type": "string",
              "description": "File path to read"
            }
          },
          "required": ["path"]
        }
      }
    ]
  }
}

// The Client now knows exactly what tools exist
// and how to call them!`,
    codeLanguage: 'json',
    keyPoint: 'MCP provides standardized tool discovery through the tools/list method, with self-documenting schemas.'
  }
];
