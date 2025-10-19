# How MCP Works: From Manual Function Calling to Standardized AI Tool Use

## Introduction: The Tool Problem in AI

AI agents are booming, but the biggest limitation isn't intelligence—it's the inability to use tools effectively.

Think about what makes a human assistant valuable. They don't just answer questions; they take actions. They check your calendar, send emails, search databases, book appointments. An AI assistant that can only generate text is like having an encyclopedia that can't turn its own pages. It knows things, but it can't *do* things.

Before the Model Context Protocol (MCP), developers faced a fundamental problem: every tool integration was a custom implementation. Want your AI to search academic papers? Write a custom API wrapper. Want it to check stock prices? Write another one. Want it to send emails? Yet another integration. Each tool required hand-written schemas, manual mapping logic, and custom execution code. It was costly, fragile, and didn't scale.

Plugin systems existed, but they were platform-specific. An OpenAI plugin wouldn't work with Claude. A LangChain tool wouldn't work with a custom agent framework. Agents couldn't dynamically discover tools or orchestrate complex workflows. They remained reactive—smart encyclopedias rather than real assistants.

MCP changed this. Think of it as the Language Server Protocol (LSP), but for AI. Just as LSP standardized how code editors talk to language analyzers, MCP standardizes how AI agents connect to tools, resources, and workflows. With MCP, an agent can discover and call external APIs automatically—fetching Apple's stock price and emailing it to you in one seamless flow.

This article takes you on a journey from the manual function-calling era to MCP's standardized approach. We'll use a real example throughout: an arXiv paper search assistant. You'll see the exact code that came before, understand what MCP contributes, learn the architecture, and follow a complete request cycle step by step.

## Before MCP: The Manual Function Calling Era

To understand what MCP provides, we need to first see what came before. Let's start with a practical example: building an AI assistant that can search academic papers on arXiv and extract information about specific papers.

### The Foundation: Two Simple Functions

Here are our two tools, written as plain Python functions:

```python
import arxiv
import json
import os
from typing import List

PAPER_DIR = "papers"

def search_papers(topic: str, max_results: int = 5) -> List[str]:
    """
    Search for papers on arXiv based on a topic and store their information.

    Args:
        topic: The topic to search for
        max_results: Maximum number of results to retrieve (default: 5)

    Returns:
        List of paper IDs found in the search
    """

    # Use arxiv to find the papers
    client = arxiv.Client()

    # Search for the most relevant articles matching the queried topic
    search = arxiv.Search(
        query = topic,
        max_results = max_results,
        sort_by = arxiv.SortCriterion.Relevance
    )

    papers = client.results(search)

    # Create directory for this topic
    path = os.path.join(PAPER_DIR, topic.lower().replace(" ", "_"))
    os.makedirs(path, exist_ok=True)

    file_path = os.path.join(path, "papers_info.json")

    # Try to load existing papers info
    try:
        with open(file_path, "r") as json_file:
            papers_info = json.load(json_file)
    except (FileNotFoundError, json.JSONDecodeError):
        papers_info = {}

    # Process each paper and add to papers_info
    paper_ids = []
    for paper in papers:
        paper_ids.append(paper.get_short_id())
        paper_info = {
            'title': paper.title,
            'authors': [author.name for author in paper.authors],
            'summary': paper.summary,
            'pdf_url': paper.pdf_url,
            'published': str(paper.published.date())
        }
        papers_info[paper.get_short_id()] = paper_info

    # Save updated papers_info to json file
    with open(file_path, "w") as json_file:
        json.dump(papers_info, json_file, indent=2)

    print(f"Results are saved in: {file_path}")

    return paper_ids

def extract_info(paper_id: str) -> str:
    """
    Search for information about a specific paper across all topic directories.

    Args:
        paper_id: The ID of the paper to look for

    Returns:
        JSON string with paper information if found, error message if not found
    """

    for item in os.listdir(PAPER_DIR):
        item_path = os.path.join(PAPER_DIR, item)
        if os.path.isdir(item_path):
            file_path = os.path.join(item_path, "papers_info.json")
            if os.path.isfile(file_path):
                try:
                    with open(file_path, "r") as json_file:
                        papers_info = json.load(json_file)
                        if paper_id in papers_info:
                            return json.dumps(papers_info[paper_id], indent=2)
                except (FileNotFoundError, json.JSONDecodeError) as e:
                    print(f"Error reading {file_path}: {str(e)}")
                    continue

    return f"There's no saved information related to paper {paper_id}."
```

These are straightforward Python functions. `search_papers()` queries arXiv's API and stores paper metadata in a JSON file. `extract_info()` retrieves details about a specific paper. Nothing complex here—just basic I/O operations.

But here's the challenge: **how do we make these functions available to a large language model?**

### The Historical Context: Function Calling Becomes Possible

This became possible in 2023 when major LLM providers introduced function calling capabilities. Before this:

- **Pre-LLM Era (pre-2020):** Chatbots used hardcoded intent classification. User says "find papers on transformers" → rule matches "find" keyword → execute predefined search function. Brittle and limited.

- **Early LLM Era (2020-2022):** Models like GPT-3 could generate text but couldn't take actions. They might respond "I would search arxiv for transformers papers" but couldn't actually do it.

- **Function Calling Era (2023-present):** Modern LLMs can examine available tools, autonomously decide which to call, generate properly-formatted arguments, and orchestrate multi-step workflows.

This was transformative. But it required developers to do significant manual work.

### Manual Work #1: Hand-Written JSON Schemas

The LLM doesn't automatically know our functions exist. We must write JSON schemas describing each tool—its name, purpose, parameters, and types. Here's what that looks like:

```python
tools = [
    {
        "name": "search_papers",
        "description": "Search for papers on arXiv based on a topic and store their information.",
        "input_schema": {
            "type": "object",
            "properties": {
                "topic": {
                    "type": "string",
                    "description": "The topic to search for"
                },
                "max_results": {
                    "type": "integer",
                    "description": "Maximum number of results to retrieve",
                    "default": 5
                }
            },
            "required": ["topic"]
        }
    },
    {
        "name": "extract_info",
        "description": "Search for information about a specific paper across all topic directories.",
        "input_schema": {
            "type": "object",
            "properties": {
                "paper_id": {
                    "type": "string",
                    "description": "The ID of the paper to look for"
                }
            },
            "required": ["paper_id"]
        }
    }
]
```

Look at this carefully. We already defined the function signature with type hints:

```python
def search_papers(topic: str, max_results: int = 5) -> List[str]:
```

But we have to manually translate this into a 20-line JSON schema. The parameter names are duplicated. The types are duplicated. The descriptions have to be written separately.

**The risk?** If we add a parameter to `search_papers()`, we must remember to update this JSON. If we change a default value, we update it in two places. The schema and the function can drift out of sync.

This is ~30 lines of boilerplate per tool. For two tools, that's 60 lines. For ten tools? 300 lines of schema maintenance.

### Manual Work #2: Tool Mapping and Execution

When the LLM decides to call a tool, it returns a string like `"search_papers"`. We need to map that string to the actual Python function and execute it. Here's the manual code:

```python
# Map tool names (strings the LLM uses) to actual Python functions
mapping_tool_function = {
    "search_papers": search_papers,
    "extract_info": extract_info
}

def execute_tool(tool_name, tool_args):
    """
    Execute a tool by name with given arguments and convert result to string.

    This function:
    1. Maps tool_name string to actual Python function
    2. Calls the function with unpacked arguments
    3. Converts result to string format the LLM can read
    """
    # Look up the function by name and call it
    result = mapping_tool_function[tool_name](**tool_args)

    # Convert result to string (LLM needs text)
    if result is None:
        result = "The operation completed but didn't return any results."

    elif isinstance(result, list):
        # Join list items: ['id1', 'id2'] → 'id1, id2'
        result = ', '.join(result)

    elif isinstance(result, dict):
        # Convert dict to formatted JSON string
        result = json.dumps(result, indent=2)

    else:
        # For any other type, convert using str()
        result = str(result)

    return result
```

This mapping dictionary must be maintained manually. Add a new tool? Add it to the dict. Rename a function? Update the dict. The execution function has to handle type conversions—lists become comma-separated strings, dicts become JSON, etc.

### Manual Work #3: The Agentic Loop

The most complex piece is the agentic loop—the code that orchestrates the conversation between the user, the LLM, and the tools. Here's a simplified version:

```python
def process_query(query):
    """
    Process a single user query through the agentic loop.

    The loop: send to LLM → LLM decides (tool or text) → execute tool if needed → repeat
    """
    # Initialize conversation with user's query
    messages = [{'role': 'user', 'content': query}]

    # Send query to LLM with tools list
    response = client.messages.create(
        max_tokens=2024,
        model='claude-3-7-sonnet-20250219',
        tools=tools,  # Our hand-written schemas
        messages=messages
    )

    # Start the agentic loop
    process_query = True
    while process_query:
        assistant_content = []

        # LLM response has one or more content blocks (text or tool_use)
        for content in response.content:

            # Case 1: LLM generated text (final answer)
            if content.type == 'text':
                print(content.text)
                assistant_content.append(content)

                # If ONLY text (no tool_use), we're done
                if len(response.content) == 1:
                    process_query = False

            # Case 2: LLM wants to call a tool
            elif content.type == 'tool_use':
                assistant_content.append(content)
                messages.append({'role': 'assistant', 'content': assistant_content})

                tool_id = content.id
                tool_args = content.input
                tool_name = content.name

                print(f"Calling tool {tool_name} with args {tool_args}")

                # Execute the tool using our manual function
                result = execute_tool(tool_name, tool_args)

                # Send tool result back to LLM
                messages.append({
                    "role": "user",
                    "content": [{
                        "type": "tool_result",
                        "tool_use_id": tool_id,
                        "content": result
                    }]
                })

                # Get LLM's next response
                response = client.messages.create(
                    max_tokens=2024,
                    model='claude-3-7-sonnet-20250219',
                    tools=tools,
                    messages=messages
                )

                # Check if this new response is final text
                if len(response.content) == 1 and response.content[0].type == "text":
                    print(response.content[0].text)
                    process_query = False
```

This loop handles the conversation flow:

1. Send user query to LLM with available tools
2. LLM responds with either text (final answer) or tool_use (wants to call a function)
3. If tool_use, execute the function and send results back to LLM
4. Loop until LLM returns text

For example, with the query **"Search for 2 papers on transformers and tell me about the first one"**, the loop runs:

- **Iteration 1:** LLM calls `search_papers("transformers", 2)` → we execute → returns `["2301.12345", "2302.67890"]` → loop continues
- **Iteration 2:** LLM calls `extract_info("2301.12345")` → we execute → returns paper details → loop continues
- **Iteration 3:** LLM returns text response summarizing the paper → we exit loop

Notice: **the LLM orchestrates this workflow autonomously**. We just provide tools and execute when asked.

### It Works, But...

This manual approach works. The AI can search papers, extract details, and provide intelligent responses. But there are serious problems lurking beneath the surface.

## The Fragmentation Problem

The manual function-calling approach has three critical issues that prevent it from scaling:

### Problem 1: Maintenance Burden

Every time you evolve a tool, you update multiple places:

```python
# Add a parameter to the function
def search_papers(topic: str, max_results: int = 5, sort_by: str = "relevance"):
    # implementation

# Update the JSON schema (don't forget!)
{
    "name": "search_papers",
    "input_schema": {
        "properties": {
            "topic": {...},
            "max_results": {...},
            "sort_by": {  # <-- Add this
                "type": "string",
                "description": "Sort criterion: relevance, date, or citations",
                "default": "relevance"
            }
        }
    }
}

# Update the mapping (if you renamed anything)
mapping_tool_function = {
    "search_papers": search_papers,  # <-- Update if renamed
    ...
}
```

With 10 tools, that's 30 potential points of failure. With 100 tools? It becomes unmaintainable.

### Problem 2: No Dynamic Discovery

The LLM can't discover tools at runtime. You must hardcode the `tools` list in every client:

```python
# In your chatbot code
tools = [tool1_schema, tool2_schema, ...]

# In your web app code
tools = [tool1_schema, tool2_schema, ...]  # Duplicated!

# In your mobile app code
tools = [tool1_schema, tool2_schema, ...]  # Duplicated again!
```

Add a new tool? Update every client. Change a tool's signature? Update every client. There's no way for a client to ask "What tools are available?" at runtime.

### Problem 3: No Standardization

Every developer implements tool execution differently:

- **Developer A** uses a mapping dict and `execute_tool()` function
- **Developer B** uses a switch statement and inline execution
- **Developer C** uses a class-based registry with decorators
- **Developer D** uses eval() (please don't)

There's no standard protocol. An OpenAI plugin won't work with Claude. A LangChain tool won't work with a custom agent framework. Each platform invents its own approach.

**The result?** Siloed, fragmented ecosystems where tools can't be shared, discovered, or composed.

## Enter MCP: A Standard Protocol

The Model Context Protocol solves these problems by doing what successful standards always do: **defining a common language**.

### What Standardization Means

Think about HTTP. Before HTTP became the standard for web communication, every application protocol was custom:

- FTP for file transfers
- SMTP for email
- Custom binary protocols for databases
- Proprietary APIs for every service

HTTP didn't eliminate these—it provided a universal layer that anything could use. Once standardized, you could:

- Build one browser that talks to any website
- Create tools that work with any HTTP API
- Cache, proxy, and optimize at the protocol level

**MCP does the same thing for AI tool use.**

Instead of every developer inventing their own tool protocol, MCP defines:

- **How clients discover capabilities** (what tools/resources/prompts are available)
- **How clients invoke tools** (standardized request/response format)
- **How servers expose functionality** (uniform interface)
- **How state is managed** (persistent connections vs stateless HTTP)

### The LSP Analogy

If you've used modern code editors like VS Code, you've benefited from the Language Server Protocol (LSP) without knowing it. Before LSP:

- Every editor implemented its own Python analyzer
- Every editor implemented its own JavaScript autocomplete
- Every editor implemented its own Go formatter

**With LSP:**
- One Python language server works with VS Code, Vim, Emacs, Sublime, etc.
- Developers build language analyzers once, editors consume them everywhere
- Standardized messages for "get completions," "find references," "format code"

**MCP applies the same pattern to AI:**

| Language Server Protocol | Model Context Protocol |
|--------------------------|------------------------|
| Code Editor (Client) | AI Application (Client) |
| Language Server (Python, JS, etc.) | MCP Server (Tools, Resources) |
| Standardized requests (completions, diagnostics) | Standardized requests (list tools, call tool) |
| JSON-RPC over stdio/HTTP | JSON-RPC over stdio/SSE |

Build a tool server once → any MCP client can use it.

### What MCP Provides

MCP is both a **specification** and an **implementation pattern**:

**The Specification defines:**
- **Primitives**: Resources (data), Prompts (templates), Tools (actions)
- **Message format**: JSON-RPC 2.0 protocol
- **Request types**: Initialize, list tools, call tool, read resource, etc.
- **Transport options**: stdio (local), SSE (remote), HTTP (future)

**The Implementation pattern provides:**
- **Server SDKs**: Auto-generate schemas from function signatures
- **Client SDKs**: Discover and call tools with standard interfaces
- **Inspector tool**: Debug servers without writing client code

Most importantly, MCP provides **separation of concerns**:

- **Tool developers** write functions with decorators
- **Server frameworks** handle protocol details
- **Client developers** discover and call tools uniformly
- **LLM integrations** work with any MCP-compliant server

Let's see what this looks like in practice.

## MCP Architecture

Understanding MCP's architecture requires understanding three layers: the primitives (what servers expose), the protocol (how communication works), and the transport (where servers run).

### The Client-Server Model

MCP follows a classic client-server architecture:

```
┌─────────────────────┐
│   MCP Client        │
│  (AI Application)   │
│                     │
│  - Discovers tools  │
│  - Calls tools      │
│  - Manages state    │
└──────────┬──────────┘
           │
           │ MCP Protocol
           │ (JSON-RPC)
           │
┌──────────▼──────────┐
│   MCP Server        │
│  (Tool Provider)    │
│                     │
│  - Exposes tools    │
│  - Executes calls   │
│  - Returns results  │
└─────────────────────┘
```

**Key insight:** The client doesn't know what tools exist until it connects. The server advertises capabilities dynamically.

### The Three Primitives

MCP servers can expose three types of capabilities:

#### 1. Resources (Read Data - RAG Pattern)

Resources are static or dynamic content the LLM can read. Think of them as the **"knowledge" layer**:

- **File contents**: Read a specific file from a codebase
- **Database records**: Query a customer database
- **API responses**: Fetch current weather data
- **Documentation**: Access product docs

**Example use case:** An MCP server that exposes your company's documentation as resources. The LLM can read and synthesize information without tool execution.

#### 2. Prompts (Template Library)

Prompts are pre-configured templates that standardize common requests:

- **Summarization prompts**: "Summarize this paper for a general audience"
- **Analysis prompts**: "Review this code for security vulnerabilities"
- **Generation prompts**: "Generate API documentation from this function"

**Example use case:** A code review server that provides prompts like "Find bugs," "Suggest improvements," "Explain complexity"—standardized across your team.

#### 3. Tools (Perform Actions)

Tools are functions the LLM can execute. This is the **"action" layer**:

- **Search tools**: Query databases, APIs, search engines
- **Modification tools**: Update records, send emails, create files
- **Analysis tools**: Run tests, compute metrics, generate reports

**Our arXiv server uses this primitive.** We expose `search_papers` and `extract_info` as tools.

### The Protocol: JSON-RPC 2.0

MCP uses JSON-RPC 2.0 as its message format. Every interaction is a request-response pair:

**Request structure:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "search_papers",
    "arguments": {
      "topic": "transformers",
      "max_results": 2
    }
  }
}
```

**Response structure:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "content": [{
      "type": "text",
      "text": "2301.12345, 2302.67890"
    }]
  }
}
```

Common request types include:

- `initialize`: Handshake to establish connection
- `tools/list`: Discover available tools
- `tools/call`: Execute a specific tool
- `resources/list`: Discover available resources
- `resources/read`: Read a specific resource
- `prompts/list`: Discover available prompts
- `prompts/get`: Retrieve a specific prompt

### Transport Layers: Where Servers Run

MCP supports multiple transports depending on where your server runs:

#### stdio (Standard I/O) - Local Servers

**Use case:** Servers running on the same machine as the client

- **Communication:** stdin/stdout pipes
- **Process model:** Client spawns server as subprocess
- **Security:** Local-only, no network exposure
- **Example:** Claude Desktop running a local filesystem server

**When to use:** Development, debugging, single-user desktop apps

#### SSE (Server-Sent Events) - Remote Servers

**Use case:** Servers running on remote infrastructure

- **Communication:** HTTP with server-sent events for streaming
- **Process model:** Server runs independently, client connects via HTTP
- **Security:** Authentication tokens, CORS, standard web security
- **Example:** Cloud-hosted tool server serving multiple clients

**When to use:** Production deployments, multi-user applications, SaaS products

#### HTTP - Future Support

Traditional request-response HTTP is on the roadmap for stateless use cases.

### Why Architecture Matters

This architecture enables several powerful patterns:

**1. Composability**
```
AI Client
    │
    ├── MCP Server A (File system tools)
    ├── MCP Server B (Web search tools)
    └── MCP Server C (Email tools)
```

The client can connect to multiple servers simultaneously. The LLM sees all tools from all servers and orchestrates workflows across them.

**2. Separation of Concerns**

- **Tool developers** focus on business logic
- **Server frameworks** handle protocol serialization
- **Client developers** build once, work with any server
- **LLM providers** integrate MCP, support all compliant servers

**3. Dynamic Discovery**

No hardcoded tool lists. The client asks "What can you do?" at runtime.

**4. Standardized Debugging**

The MCP Inspector works with any server—no custom debugging tools needed.

Now let's see this architecture in action by transforming our manual arXiv example into an MCP server.

## Building with MCP: Transforming the arXiv Example

Remember our manual implementation with hand-written schemas, mapping dicts, and execution logic? Let's see how MCP eliminates that work.

### Side-by-Side: Before and After

**Before (Manual - L3 Approach):**

```python
# 1. Write the function
def search_papers(topic: str, max_results: int = 5) -> List[str]:
    """Search for papers on arXiv..."""
    # implementation

# 2. Write the schema (30 lines!)
tools = [{
    "name": "search_papers",
    "description": "Search for papers on arXiv based on a topic and store their information.",
    "input_schema": {
        "type": "object",
        "properties": {
            "topic": {
                "type": "string",
                "description": "The topic to search for"
            },
            "max_results": {
                "type": "integer",
                "description": "Maximum number of results to retrieve",
                "default": 5
            }
        },
        "required": ["topic"]
    }
}]

# 3. Create mapping dict
mapping_tool_function = {
    "search_papers": search_papers
}

# 4. Write execution logic
def execute_tool(tool_name, tool_args):
    result = mapping_tool_function[tool_name](**tool_args)
    # Manual type conversion...
    return result
```

**After (MCP - L4 Approach):**

```python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("research")

@mcp.tool()
def search_papers(topic: str, max_results: int = 5) -> List[str]:
    """
    Search for papers on arXiv based on a topic and store their information.

    Args:
        topic: The topic to search for
        max_results: Maximum number of results to retrieve (default: 5)

    Returns:
        List of paper IDs found in the search
    """
    # Same implementation as before!
    client = arxiv.Client()
    # ... rest of the code unchanged
```

**That's it.** Same function, same docstring, one decorator. No manual schema, no mapping dict, no execution boilerplate.

### The Magic of FastMCP

FastMCP is a high-level framework that makes building MCP servers trivial. Here's what happens when you use the `@mcp.tool()` decorator:

**Step 1: Introspection**

FastMCP reads your function signature and docstring:

```python
def search_papers(topic: str, max_results: int = 5) -> List[str]:
    """
    Search for papers on arXiv based on a topic and store their information.

    Args:
        topic: The topic to search for
        max_results: Maximum number of results to retrieve (default: 5)
    """
```

**Step 2: Auto-Generate MCP Schema**

It automatically builds the JSON schema:

```json
{
  "name": "search_papers",
  "description": "Search for papers on arXiv based on a topic and store their information.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "topic": {
        "type": "string",
        "description": "The topic to search for"
      },
      "max_results": {
        "type": "integer",
        "description": "Maximum number of results to retrieve (default: 5)",
        "default": 5
      }
    },
    "required": ["topic"]
  }
}
```

**How?**

- `topic: str` → `"type": "string"`
- `max_results: int = 5` → `"type": "integer", "default": 5`
- Return type `List[str]` → Inferred output structure
- First line of docstring → tool description
- Args section → parameter descriptions

**Step 3: Register in Internal Tool Registry**

FastMCP maintains an internal registry:

```python
# Internally, FastMCP does something like:
_tool_registry = {
    "search_papers": {
        "function": search_papers,
        "schema": {...}  # auto-generated schema
    }
}
```

No manual mapping dict needed!

**Step 4: Handle Protocol Messages**

When an MCP client sends requests, FastMCP automatically routes them:

```python
# Client sends: tools/list
# FastMCP responds with all registered tool schemas

# Client sends: tools/call("search_papers", {"topic": "LLM", "max_results": 2})
# FastMCP:
#   1. Looks up "search_papers" in registry
#   2. Calls the function with arguments
#   3. Wraps the result in MCP response format
#   4. Returns to client
```

### The Complete MCP Server

Here's the full server code from L4:

```python
import arxiv
import json
import os
from typing import List
from mcp.server.fastmcp import FastMCP

PAPER_DIR = "papers"

# Initialize FastMCP server
mcp = FastMCP("research")

@mcp.tool()
def search_papers(topic: str, max_results: int = 5) -> List[str]:
    """
    Search for papers on arXiv based on a topic and store their information.

    Args:
        topic: The topic to search for
        max_results: Maximum number of results to retrieve (default: 5)

    Returns:
        List of paper IDs found in the search
    """
    client = arxiv.Client()
    search = arxiv.Search(
        query = topic,
        max_results = max_results,
        sort_by = arxiv.SortCriterion.Relevance
    )
    papers = client.results(search)

    path = os.path.join(PAPER_DIR, topic.lower().replace(" ", "_"))
    os.makedirs(path, exist_ok=True)
    file_path = os.path.join(path, "papers_info.json")

    try:
        with open(file_path, "r") as json_file:
            papers_info = json.load(json_file)
    except (FileNotFoundError, json.JSONDecodeError):
        papers_info = {}

    paper_ids = []
    for paper in papers:
        paper_ids.append(paper.get_short_id())
        paper_info = {
            'title': paper.title,
            'authors': [author.name for author in paper.authors],
            'summary': paper.summary,
            'pdf_url': paper.pdf_url,
            'published': str(paper.published.date())
        }
        papers_info[paper.get_short_id()] = paper_info

    with open(file_path, "w") as json_file:
        json.dump(papers_info, json_file, indent=2)

    print(f"Results are saved in: {file_path}")
    return paper_ids

@mcp.tool()
def extract_info(paper_id: str) -> str:
    """
    Search for information about a specific paper across all topic directories.

    Args:
        paper_id: The ID of the paper to look for

    Returns:
        JSON string with paper information if found, error message if not found
    """
    for item in os.listdir(PAPER_DIR):
        item_path = os.path.join(PAPER_DIR, item)
        if os.path.isdir(item_path):
            file_path = os.path.join(item_path, "papers_info.json")
            if os.path.isfile(file_path):
                try:
                    with open(file_path, "r") as json_file:
                        papers_info = json.load(json_file)
                        if paper_id in papers_info:
                            return json.dumps(papers_info[paper_id], indent=2)
                except (FileNotFoundError, json.JSONDecodeError) as e:
                    print(f"Error reading {file_path}: {str(e)}")
                    continue

    return f"There's no saved information related to paper {paper_id}."

if __name__ == "__main__":
    # Start the MCP server using stdio transport
    mcp.run(transport='stdio')
```

**That's the entire server.** No schemas, no mapping, no execution boilerplate. FastMCP handles it all.

### What We Eliminated

Let's recap what MCP automated:

✅ **Manual Work #1 (Hand-written schemas)**: Eliminated with `@mcp.tool()`
- Before: ~30 lines of JSON per tool
- After: One decorator

✅ **Manual Work #2 (Tool mapping and execution)**: Eliminated with FastMCP's internal registry
- Before: Mapping dict + execute_tool function
- After: Handled automatically

⏳ **Manual Work #3 (Agentic loop)**: Still needed in client code
- But written *once* and reused for *any* MCP server
- Not specific to arXiv tools—works with filesystem, web search, email, etc.

**The transformation:**
- **Before**: ~150 lines of boilerplate for 2 tools
- **After**: ~80 lines of actual business logic, zero boilerplate

Now let's see this server in action.

## The MCP Request Cycle: A Complete Walkthrough

To understand how MCP works in practice, let's walk through a complete request cycle using our arXiv server. We'll use the MCP Inspector—a debugging tool that acts as an MCP client—to see exactly what messages are exchanged.

### Setting Up the Environment

First, we need to set up our development environment and start the server. We'll use `uv`, a fast Python package manager:

```bash
# Navigate to project directory
cd mcp_project

# Initialize project with uv
uv init

# Create virtual environment
uv venv

# Activate virtual environment
source .venv/bin/activate

# Install dependencies
uv add mcp arxiv
```

Now we can start the server with the MCP Inspector:

```bash
# Launch inspector with our server
npx @modelcontextprotocol/inspector uv run research_server.py
```

The Inspector starts and displays:
```
MCP Inspector is running at http://localhost:5173
```

### Understanding the Inspector

Before we dive into the request cycle, let's understand what we're looking at. The MCP Inspector is a browser-based debugging tool that:

- **Acts as an MCP client** - It speaks the MCP protocol
- **Connects to your server** - Via stdio, SSE, or HTTP
- **Shows protocol messages** - You see raw JSON-RPC requests/responses
- **Provides a sandbox** - Test tools without writing client code

Think of it like Postman for APIs, but for MCP servers.

### Phase 1: The Initialize Handshake

When we click "Connect" in the Inspector, the first message sent is an `initialize` request. This is the handshake that establishes the connection.

**Client sends:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "roots": {
        "listChanged": true
      }
    },
    "clientInfo": {
      "name": "inspector",
      "version": "1.0.0"
    }
  }
}
```

**What's happening here?**

- `method: "initialize"` - This is the handshake request
- `protocolVersion` - Client declares which MCP version it speaks
- `capabilities` - Client tells server what it can do (e.g., handle root changes)
- `clientInfo` - Client identifies itself

**Server responds:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "tools": {},
      "resources": {},
      "prompts": {}
    },
    "serverInfo": {
      "name": "research",
      "version": "0.1.0"
    }
  }
}
```

**What's the server saying?**

- `protocolVersion` - Server confirms it speaks the same version
- `capabilities.tools` - "I have tools available"
- `capabilities.resources` - "I have resources available" (we don't, but the field exists)
- `capabilities.prompts` - "I have prompts available" (we don't, but the field exists)
- `serverInfo` - Server identifies itself as "research"

**Why this matters:**

This is **dynamic capability discovery**. The client didn't hardcode "this server has tools." The server advertised its capabilities. If we added resources or prompts later, clients would automatically discover them.

This is fundamentally different from the manual approach where you hardcoded the `tools` list in every client.

### Phase 2: Tool Discovery

Now that the connection is established, the Inspector wants to know what tools are available. It sends a `tools/list` request.

**Client sends:**
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list"
}
```

**Server responds:**
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "tools": [
      {
        "name": "search_papers",
        "description": "Search for papers on arXiv based on a topic and store their information.",
        "inputSchema": {
          "type": "object",
          "properties": {
            "topic": {
              "type": "string",
              "description": "The topic to search for"
            },
            "max_results": {
              "type": "integer",
              "description": "Maximum number of results to retrieve (default: 5)",
              "default": 5
            }
          },
          "required": ["topic"]
        }
      },
      {
        "name": "extract_info",
        "description": "Search for information about a specific paper across all topic directories.",
        "inputSchema": {
          "type": "object",
          "properties": {
            "paper_id": {
              "type": "string",
              "description": "The ID of the paper to look for"
            }
          },
          "required": ["paper_id"]
        }
      }
    ]
  }
}
```

**What just happened?**

FastMCP returned the auto-generated schemas for both our tools. The client now knows:

- **Tool 1**: `search_papers` - takes a required `topic` string and optional `max_results` integer
- **Tool 2**: `extract_info` - takes a required `paper_id` string

The Inspector displays these in its UI as clickable tools with form fields for parameters.

**The key insight:**

We wrote **zero lines of JSON** to create these schemas. FastMCP introspected our function signatures and docstrings. If we add a third tool tomorrow, it appears in `tools/list` automatically.

### Phase 3: Tool Execution (Part 1 - Search Papers)

Let's search for papers on "LLM interpretability". In the Inspector UI, we:

1. Click on `search_papers`
2. Fill in `topic: "LLM interpretability"`
3. Fill in `max_results: 2`
4. Click "Execute"

**Client sends:**
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "search_papers",
    "arguments": {
      "topic": "LLM interpretability",
      "max_results": 2
    }
  }
}
```

**What's in this request?**

- `method: "tools/call"` - Execute a tool
- `name: "search_papers"` - Which tool to execute
- `arguments` - The parameters, properly typed (string and integer)

**On the server side, FastMCP:**

1. Receives the JSON-RPC request
2. Looks up `"search_papers"` in its tool registry
3. Validates the arguments against the schema
4. Calls our Python function: `search_papers("LLM interpretability", 2)`
5. Gets the return value: `["2301.12345", "2302.67890"]` (example IDs)
6. Wraps it in an MCP response

**Server responds:**
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "2301.12345, 2302.67890"
      }
    ]
  }
}
```

**Meanwhile, on the filesystem:**

The function created a new directory and file:
```
papers/
  llm_interpretability/
    papers_info.json
```

The `papers_info.json` contains:
```json
{
  "2301.12345": {
    "title": "Interpreting Neural Networks through the Polytope Lens",
    "authors": ["Alice Smith", "Bob Johnson"],
    "summary": "We propose a novel geometric framework...",
    "pdf_url": "http://arxiv.org/pdf/2301.12345",
    "published": "2023-01-15"
  },
  "2302.67890": {
    "title": "Attention Mechanisms: A Survey",
    "authors": ["Carol Williams"],
    "summary": "This survey reviews recent advances...",
    "pdf_url": "http://arxiv.org/pdf/2302.67890",
    "published": "2023-02-20"
  }
}
```

**What the Inspector shows:**

In the UI, we see the response: `"2301.12345, 2302.67890"`

This is exactly what an LLM-powered client would receive. The LLM could now decide to call `extract_info` with one of these IDs.

### Phase 4: Tool Execution (Part 2 - Extract Paper Info)

Let's get details about the first paper. In the Inspector:

1. Click on `extract_info`
2. Fill in `paper_id: "2301.12345"`
3. Click "Execute"

**Client sends:**
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "extract_info",
    "arguments": {
      "paper_id": "2301.12345"
    }
  }
}
```

**Server processes:**

1. FastMCP receives the request
2. Looks up `"extract_info"` in registry
3. Calls: `extract_info("2301.12345")`
4. The function searches `papers/` directories for this ID
5. Finds it in `papers/llm_interpretability/papers_info.json`
6. Returns the JSON string

**Server responds:**
```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\n  \"title\": \"Interpreting Neural Networks through the Polytope Lens\",\n  \"authors\": [\"Alice Smith\", \"Bob Johnson\"],\n  \"summary\": \"We propose a novel geometric framework for understanding how neural networks learn representations. By viewing activation spaces as convex polytopes, we reveal the underlying structure that emerges during training...\",\n  \"pdf_url\": \"http://arxiv.org/pdf/2301.12345\",\n  \"published\": \"2023-01-15\"\n}"
      }
    ]
  }
}
```

**What the Inspector shows:**

A formatted display of the paper information—title, authors, summary, URL, and publication date.

### The Complete Cycle in Action

Let's trace what just happened from a high level:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Initialize Handshake                                     │
│    Client: "I speak MCP 2024-11-05, here's what I can do"  │
│    Server: "Same version, I have tools/resources/prompts"  │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Tool Discovery                                           │
│    Client: "What tools do you have?"                        │
│    Server: "Here are my tools: search_papers, extract_info" │
│            (with full schemas auto-generated by FastMCP)    │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Tool Execution #1                                        │
│    Client: "Call search_papers(topic='LLM interpretability',│
│             max_results=2)"                                 │
│    Server: Executes function → Returns ["2301.12345", ...] │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Tool Execution #2                                        │
│    Client: "Call extract_info(paper_id='2301.12345')"      │
│    Server: Executes function → Returns paper details JSON   │
└─────────────────────────────────────────────────────────────┘
```

### What This Means for LLM Integration

In our manual implementation (L3), the LLM orchestrated this workflow through the agentic loop. With MCP, **the same pattern applies**—but now the client is standardized:

**User query:** "Search for 2 papers on LLM interpretability and tell me about the first one"

**The LLM-powered MCP client:**

1. **Sends initialize** - Establishes connection
2. **Sends tools/list** - Discovers available tools
3. **Sees** `search_papers` and `extract_info` in the response
4. **Decides** to call `search_papers` based on the query
5. **Sends tools/call** for `search_papers("LLM interpretability", 2)`
6. **Receives** paper IDs
7. **Decides** to call `extract_info` to get details about first paper
8. **Sends tools/call** for `extract_info("2301.12345")`
9. **Receives** paper details
10. **Synthesizes** a natural language response to the user

**The key difference from L3:**

- ✅ No hardcoded tool list
- ✅ No manual schema maintenance
- ✅ Client discovers tools at runtime
- ✅ Same client works with *any* MCP server

### Additional Protocol Features

Our walkthrough showed the core cycle, but MCP supports more:

**Server Notifications:**

Servers can send unsolicited notifications:
```json
{
  "jsonrpc": "2.0",
  "method": "notifications/tools/list_changed"
}
```

This tells clients "my tool list changed, call tools/list again." Enables dynamic tool registration.

**Output Schemas:**

Tools can declare what structure they return:
```python
@mcp.tool()
def search_papers(topic: str) -> List[str]:
    """..."""
    # FastMCP can infer output schema from return type
```

**Error Handling:**

Standard JSON-RPC error responses:
```json
{
  "jsonrpc": "2.0",
  "id": 5,
  "error": {
    "code": -32602,
    "message": "Invalid params: topic is required"
  }
}
```

**Resource Access:**

Similar pattern for resources:
```json
// Client: "What resources are available?"
{"method": "resources/list"}

// Server: "Here are my resources"
{"result": {"resources": [...]}}

// Client: "Read resource X"
{"method": "resources/read", "params": {"uri": "file:///path/to/doc"}}
```

This completes our walkthrough of the MCP request cycle. We've seen every major phase—from handshake to tool discovery to execution—using a real example.

## Conclusion: The Transformation

Let's reflect on what we've learned by revisiting the core problems that motivated MCP.

### What MCP Eliminated

**Before MCP (Manual Function Calling):**

- 📝 **Hand-written schemas** - ~30 lines of JSON per tool
- 🗺️ **Manual mapping** - Dictionary connecting names to functions
- 🔄 **Type conversion boilerplate** - Converting function results to LLM-readable strings
- 🔗 **Hardcoded tool lists** - Every client duplicates the tool definitions
- 🏗️ **Platform-specific implementations** - No standardization across frameworks

**With MCP:**

- ✅ **Auto-generated schemas** - `@mcp.tool()` decorator introspects functions
- ✅ **Automatic routing** - FastMCP maintains internal registry
- ✅ **Built-in serialization** - Protocol handles type conversions
- ✅ **Dynamic discovery** - Clients ask servers for capabilities at runtime
- ✅ **Standardized protocol** - Build once, works everywhere

### The Real Innovation

MCP didn't invent function calling—that was already working in 2023. What MCP invented was **standardization and automation**.

It's the difference between:

- **Everyone writing their own HTTP library** → Using the HTTP standard
- **Every editor implementing Python analysis** → Using the Language Server Protocol
- **Every developer creating tool schemas** → Using MCP decorators

The pattern is the same. The innovation is making it universal.

### The Ecosystem Vision

With MCP, we're moving toward an ecosystem where:

**Tool developers** build servers once:
```python
@mcp.tool()
def my_tool():
    """A reusable tool"""
```

**Client developers** write MCP clients that work with *any* server:
```python
# Discover and use tools from any MCP server
tools = await client.list_tools()
result = await client.call_tool("my_tool", {...})
```

**End users** benefit from composability:
- Connect Claude Desktop to filesystem + web search + email servers
- Build custom agents that combine company-specific tools
- Share servers across teams without rewriting client code

**The vision:** A marketplace of MCP servers that any AI application can use.

### When to Use MCP

MCP isn't always the answer. Use it when you need:

✅ **Stateful connections** - Multi-turn conversations with context
✅ **Dynamic discovery** - Client doesn't know tools ahead of time
✅ **Standardization** - Share tools across multiple applications
✅ **Real-time updates** - Server can notify clients of changes

**Don't use MCP for:**

❌ **One-off API calls** - Simple HTTP requests are fine
❌ **Fully static tools** - If tools never change, hardcoding works
❌ **Performance-critical paths** - JSON-RPC has overhead
❌ **Legacy integrations** - When existing APIs already work well

### What We Built

Through this journey, we:

1. **Started with manual function calling** - Saw the three manual steps and 150+ lines of boilerplate
2. **Identified the problems** - Maintenance burden, no discovery, no standardization
3. **Learned MCP's solution** - Protocol, primitives, and architecture
4. **Transformed our example** - From manual schemas to `@mcp.tool()` decorators
5. **Walked through the protocol** - Initialize, discover, execute with real messages

The same arXiv tools. The same functionality. But now standardized, discoverable, and reusable.

### The Future

MCP is early days—the 2024 era of AI tooling. As adoption grows:

- **More transports** - HTTP support for stateless use cases
- **Better tooling** - Debuggers, profilers, test frameworks
- **Server marketplaces** - Discover and install servers from registries
- **Advanced patterns** - Multi-server orchestration, permission systems, caching strategies
- **LLM-native features** - Servers that understand context windows, streaming, and model capabilities

But the foundation is here. The pattern is proven. And you now understand how it works.

### Go Build

You have everything you need to build MCP servers:

```bash
# Install dependencies
pip install mcp arxiv

# Write your server
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("my-server")

@mcp.tool()
def my_tool(param: str) -> str:
    """Your tool description"""
    return f"Processed: {param}"

if __name__ == "__main__":
    mcp.run(transport='stdio')
```

Test it with the Inspector. Share it with colleagues. Integrate it with Claude Desktop. Build the AI-powered future, one standardized tool at a time.

---

**Resources:**

- [MCP Specification](https://modelcontextprotocol.io)
- [FastMCP Documentation](https://github.com/jlowin/fastmcp)
- [MCP Inspector](https://github.com/modelcontextprotocol/inspector)
- [Python SDK](https://github.com/modelcontextprotocol/python-sdk)
- [Example Servers](https://github.com/modelcontextprotocol/servers)

The transformation from manual function calling to MCP isn't just technical—it's cultural. We're moving from fragmented, siloed tool integrations to a standardized ecosystem where AI agents can truly act as assistants.

The tools are ready. The protocol is proven. Now it's your turn to build.
