import express from 'express';
import cors from 'cors';
import { webSearchToolDefinition, executeWebSearch } from './tools/web_search.js';
import { databaseQueryToolDefinition, executeDatabaseQuery } from './tools/database_query.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'MCP Server is running' });
});

// Simplified MCP-style JSON-RPC endpoint
app.post('/mcp', async (req, res) => {
  const { method, params } = req.body;
  console.log(`📡 MCP request: ${method}`, params);

  try {
    // Handle initialize
    if (method === 'initialize') {
      console.log('🔌 Initialize request');
      const response = {
        jsonrpc: '2.0',
        id: req.body.id,
        result: {
          protocolVersion: '2024-11-05',
          capabilities: { tools: {} },
          serverInfo: { name: 'chatgpt-mcp-server', version: '1.0.0' }
        }
      };
      return res.json(response);
    }

    // Handle tools/list
    if (method === 'tools/list') {
      console.log('📋 tools/list request');
      const response = {
        jsonrpc: '2.0',
        id: req.body.id,
        result: {
          tools: [webSearchToolDefinition, databaseQueryToolDefinition]
        }
      };
      return res.json(response);
    }

    // Handle tools/call
    if (method === 'tools/call') {
      const { name, arguments: args } = params;
      console.log(`🔧 tools/call: ${name}`, args);

      let result;
      if (name === 'web_search') {
        result = await executeWebSearch(args);
      } else if (name === 'database_query') {
        result = await executeDatabaseQuery(args);
      } else {
        throw new Error(`Unknown tool: ${name}`);
      }

      const response = {
        jsonrpc: '2.0',
        id: req.body.id,
        result
      };
      return res.json(response);
    }

    // Unknown method
    res.status(400).json({
      jsonrpc: '2.0',
      id: req.body.id,
      error: { code: -32601, message: `Method not found: ${method}` }
    });
  } catch (error: any) {
    console.error('❌ MCP error:', error);
    res.status(500).json({
      jsonrpc: '2.0',
      id: req.body.id,
      error: { code: -32603, message: error.message }
    });
  }
});

// Traditional HTTP endpoint (for comparison)
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  console.log('💬 HTTP chat request:', message);

  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Simple mock response
  const response = {
    role: 'assistant',
    content: `HTTP Mode: I received "${message}". Remember, in HTTP mode I can't use tools like web search or database queries. Each request is independent and stateless.`
  };

  res.json(response);
});

app.listen(PORT, () => {
  console.log(`
🚀 MCP Server running on http://localhost:${PORT}

Endpoints:
  - GET  /health          Health check
  - GET  /mcp             MCP SSE endpoint
  - POST /api/chat        Traditional HTTP chat

Ready for connections!
  `);
});
